import { randomBytes } from "node:crypto";
import { allAccepted, TERMS_VERSION } from "../../lib/booking-consent";
import Stripe from "stripe";
import { hasSupabaseOrders, upsertOrder } from "../../lib/supabase-orders";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd"]);

function toMinorUnits(amount, currency) {
  const factor = ZERO_DECIMAL.has(String(currency).toLowerCase()) ? 1 : 100;
  return Math.round(amount * factor);
}

function newOrderNumber() {
  return `KV-${randomBytes(10).toString("hex").toUpperCase()}`;
}

export async function POST(req) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local." }, { status: 500 });
  }

  try {
    const body = await req.json();
    if (body?.termsVersion !== TERMS_VERSION || !allAccepted(body?.acceptances)) {
      return Response.json({ error: "Please confirm all three booking terms before paying." }, { status: 400 });
    }
    const { checkin, checkout, guests, nights, base, services } = body || {};
    const email = String(body?.email || "").trim().toLowerCase();
    const primaryGuestName = String(body?.primaryGuestName || "").trim().replace(/\s+/gu, " ");
    const customerTimezone = String(body?.customerTimeZone || "UTC").trim();
    try {
      new Intl.DateTimeFormat("en", { timeZone: customerTimezone });
    } catch {
      return Response.json({ error: "Invalid customer time zone." }, { status: 400 });
    }
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      primaryGuestName.length < 2 ||
      primaryGuestName.length > 100 ||
      !/^[\p{L}\p{M} ]+$/u.test(primaryGuestName)
    ) {
      return Response.json({ error: "Enter the primary guest name and a valid payment email." }, { status: 400 });
    }
    const currency = String(body?.currency || process.env.STRIPE_CURRENCY || "cny").toLowerCase();

    if (!/^[a-z]{3}$/.test(currency)) {
      return Response.json({ error: "Invalid currency." }, { status: 400 });
    }
    if (!checkin || !checkout || !Number.isFinite(nights) || nights < 1 || !Number.isFinite(base) || base <= 0) {
      return Response.json({ error: "Invalid booking details." }, { status: 400 });
    }

    // NOTE: amounts arrive pre-converted by the client using the same FX source used for the on-screen price.
    // Before going live, recompute totals server-side from a price catalog to prevent price tampering.
    const orderNumber = newOrderNumber();
    const lineItems = [
      {
        quantity: 1,
        price_data: {
          currency,
          product_data: {
            name: `Kv's nest · accommodation (${nights} night${nights === 1 ? "" : "s"})`,
            description: `${checkin} → ${checkout} · ${guests || 1} guest(s)`,
          },
          unit_amount: toMinorUnits(base, currency),
        },
      },
    ];

    for (const item of services || []) {
      if (!item || !item.count || item.count < 1) continue;
      const qty = Math.max(1, Math.round(item.count));
      lineItems.push({
        quantity: qty,
        price_data: {
          currency,
          product_data: {
            name: item.name || "Add-on service",
            description: item.unit ? `Per ${item.unit}` : undefined,
          },
          unit_amount: toMinorUnits(Number(item.price) || 0, currency),
        },
      });
    }

    const orderMetadata = {
      guest_locale: /^(en|zh-CN|zh-TW|ja|ko|fr|es|th|ms|vi)$/.test(String(body.locale)) ? String(body.locale) : "en",
      terms_version: TERMS_VERSION,
      terms_accepted_at: new Date().toISOString(),
      accepted_terms: "true",
      accepted_damage_and_safety: "true",
      accepted_refund_policy: "true",
      order_number: orderNumber,
      checkin: String(checkin),
      checkout: String(checkout),
      guests: String(guests || 1),
      nights: String(Math.round(nights)),
      currency,
      payer_email: email,
      primary_guest_name: primaryGuestName,
      customer_timezone: customerTimezone,
    };
    const amountTotal = lineItems.reduce((sum, item) => sum + item.quantity * item.price_data.unit_amount, 0);
    orderMetadata.amount_total = String(amountTotal);

    const origin = (req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "https://kvnest.vercel.app").replace(/\/+$/, "");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      client_reference_id: orderNumber,
      customer_email: email,
      success_url: `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?payment=cancelled`,
      metadata: orderMetadata,
      payment_intent_data: { metadata: orderMetadata },
    });

    if (hasSupabaseOrders()) {
      try {
        await upsertOrder({
          order_number: orderNumber,
          stripe_checkout_session_id: session.id,
          stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
          stripe_mode: session.livemode ? "live" : "test",
          customer_timezone: customerTimezone,
          payer_email: email,
          primary_guest_name: primaryGuestName,
          checkin_date: String(checkin),
          checkout_date: String(checkout),
          guest_count: Math.max(1, Math.round(Number(guests) || 1)),
          nights: Math.round(nights),
          currency,
          amount_total: amountTotal,
          payment_status: "unpaid",
          booking_status: "awaiting_payment",
          updated_at: new Date().toISOString(),
        });
      } catch (error) {
        console.error("Checkout order persistence failed:", {
          stage: "supabase_order_upsert",
          status: error?.status || null,
          code: error?.causeCode || error?.code || null,
          supabaseHost: error?.supabaseHost || null,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return Response.json({ url: session.url, orderNumber });
  } catch (err) {
    console.error("Stripe checkout session error:", {
      type: err?.type || null,
      code: err?.code || null,
      status: err?.status || null,
      message: err instanceof Error ? err.message : String(err),
    });
    return Response.json({ error: "Could not start checkout. Please try again." }, { status: 500 });
  }
}
