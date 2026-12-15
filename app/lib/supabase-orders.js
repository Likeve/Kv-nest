const ORDER_SELECT = [
  "order_number",
  "stripe_mode",
  "customer_timezone",
  "payer_email",
  "primary_guest_name",
  "checkin_date",
  "checkout_date",
  "guest_count",
  "nights",
  "currency",
  "amount_total",
  "payment_status",
  "booking_status",
  "created_at",
].join(",");

export function hasSupabaseOrders() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase order storage is not configured.");
  return { url, key };
}

async function supabaseRequest(path, init = {}) {
  const { url, key } = getSupabaseConfig();
  let response;
  try {
    response = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    error.supabaseHost = new URL(url).host;
    error.causeCode = error?.cause?.code || error?.code || null;
    throw error;
  }
  if (!response.ok) {
    const error = new Error(`Supabase order request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return response;
}

export async function upsertOrder(record) {
  const query = new URLSearchParams({ on_conflict: "stripe_checkout_session_id" });
  await supabaseRequest(`orders?${query}`, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(record),
  });
}

function normalizeGuestName(value) {
  return String(value || "").trim().replace(/\s+/gu, " ").toLowerCase();
}

export async function findOrders(orderNumber, email, primaryGuestName) {
  const query = new URLSearchParams({
    select: ORDER_SELECT,
    payer_email: "eq." + email,
    order: "created_at.desc",
    limit: "100",
  });
  if (orderNumber) query.set("order_number", "eq." + orderNumber);

  const response = await supabaseRequest(`orders?${query}`);
  const rows = await response.json();
  const expectedName = normalizeGuestName(primaryGuestName);
  return rows.filter((row) => !expectedName || normalizeGuestName(row.primary_guest_name) === expectedName);
}

export async function findOrderByNumber(orderNumber) {
  const query = new URLSearchParams({
    select: ORDER_SELECT,
    order_number: "eq." + orderNumber,
    limit: "1",
  });
  const response = await supabaseRequest(`orders?${query}`);
  const rows = await response.json();
  return rows[0] || null;
}

export async function findOrderByCheckoutSession(sessionId) {
  const query = new URLSearchParams({
    select: ORDER_SELECT,
    stripe_checkout_session_id: "eq." + sessionId,
    limit: "1",
  });
  const response = await supabaseRequest(`orders?${query}`);
  const rows = await response.json();
  return rows[0] || null;
}
export async function updateOrderPaymentStatus(paymentIntentId, paymentStatus) {
  const query = new URLSearchParams({ stripe_payment_intent_id: `eq.${paymentIntentId}` });
  await supabaseRequest(`orders?${query}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ payment_status: paymentStatus, updated_at: new Date().toISOString() }),
  });
}

function stripeId(value) {
  return typeof value === "string" ? value : value?.id || null;
}

export function orderRecordFromCheckoutSession(session, overrides = {}) {
  const metadata = session.metadata || {};
  if (!metadata.order_number) return null;

  const isPaid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
  const paymentStatus = overrides.paymentStatus || (isPaid ? "paid" : "processing");
  const bookingStatus = overrides.bookingStatus || (isPaid ? "needs_confirmation" : "awaiting_payment");
  const guestCount = Number.parseInt(metadata.guests, 10);
  const nights = Number.parseInt(metadata.nights, 10);
  const amountTotal = Number.isFinite(session.amount_total)
    ? session.amount_total
    : Number.parseInt(metadata.amount_total, 10);

  return {
    order_number: metadata.order_number,
    stripe_mode: session.livemode ? "live" : "test",
    customer_timezone: metadata.customer_timezone || "UTC",
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: stripeId(session.payment_intent),
    payer_email: (session.customer_details?.email || session.customer_email || metadata.payer_email || "").trim().toLowerCase() || null,
    primary_guest_name: String(metadata.primary_guest_name || "").trim().replace(/\s+/gu, " ") || null,
    checkin_date: metadata.checkin || null,
    checkout_date: metadata.checkout || null,
    guest_count: Number.isFinite(guestCount) && guestCount > 0 ? guestCount : 1,
    nights: Number.isFinite(nights) && nights > 0 ? nights : null,
    currency: (session.currency || metadata.currency || "cny").toLowerCase(),
    amount_total: Number.isFinite(amountTotal) ? amountTotal : null,
    payment_status: paymentStatus,
    booking_status: bookingStatus,
    updated_at: new Date().toISOString(),
  };
}

export function maskEmail(email) {
  const [local = "", domain = ""] = String(email || "").split("@");
  if (!local || !domain) return "";
  return `${local.slice(0, 1)}•••@${domain}`;
}

export async function getNotificationOrder(sessionId) {
  const query = new URLSearchParams({
    select: ORDER_SELECT + ",guest_email_sent_at,host_email_sent_at,host_review_token,host_review_expires_at",
    stripe_checkout_session_id: "eq." + sessionId,
    payment_status: "eq.paid",
    booking_status: "in.(needs_confirmation,confirmed)",
  });
  const rows = await (await supabaseRequest(`orders?${query}`)).json();
  return rows[0];
}

export async function markMailSent(orderNumber, recipient) {
  const column = recipient === "host" ? "host_email_sent_at" : "guest_email_sent_at";
  const query = new URLSearchParams({ order_number: "eq." + orderNumber, [column]: "is.null" });
  await supabaseRequest(`orders?${query}`, {
    method: "PATCH",
    body: JSON.stringify({ [column]: new Date().toISOString() }),
  });
}

// A conditional UPDATE consumes the token atomically. Previewing is read-only.
export async function reviewBooking(token, confirm) {
  const query = new URLSearchParams({
    select: "order_number,primary_guest_name,checkin_date,checkout_date,guest_count,nights,amount_total,currency,stripe_mode,booking_status",
    host_review_token: "eq." + token,
    host_review_expires_at: "gt." + new Date().toISOString(),
    payment_status: "eq.paid",
    booking_status: "eq.needs_confirmation",
  });
  const response = await supabaseRequest(`orders?${query}`, confirm ? {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ booking_status: "confirmed", updated_at: new Date().toISOString() }),
  } : {});
  const rows = await response.json();
  return rows[0];
}
