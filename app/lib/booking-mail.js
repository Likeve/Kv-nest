import { getNotificationOrder, markMailSent } from "./supabase-orders.js";
import { localizedCopy, formatMoney } from "./order-copy.js";
import { bookingMessages } from "./booking-messages.js";

function escape(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function message(order, recipient, locale, hostEmail) {
  const host = recipient === "host";
  const test = order.stripe_mode === "test";
  const lang = host ? "zh-CN" : locale || "en";
  const labels = localizedCopy(lang);
  const copy = bookingMessages(lang);
  const site = new URL(process.env.BOOKING_SITE_URL || "https://www.kvnest.life").origin;
  const to = host ? hostEmail : test ? process.env.BOOKING_TEST_GUEST_EMAIL || hostEmail : order.payer_email;
  const title = (test ? "[TEST] " : "") + (host ? "新订单已付款，请确认预订" : copy.title);
  const note = host
    ? "请核对入住日期和人数，再打开下方链接确认。链接自付款通知起 7 天内有效，仅限你本人使用，请勿转发。"
    : order.booking_status === "confirmed" ? copy.confirmed : copy.pending;
  const link = host
    ? site + "/host/confirm#" + order.host_review_token
    : site + "/order/success?order=" + order.order_number + "&lang=" + encodeURIComponent(lang);
  const action = host ? "查看并确认预订" : labels.details;
  const rows = [
    [labels.orderNumber, order.order_number],
    [labels.guestName, order.primary_guest_name],
    ...(host ? [[labels.paymentEmail, order.payer_email]] : []),
    [labels.checkin, order.checkin_date], [labels.checkout, order.checkout_date],
    [labels.nights, order.nights], [labels.guests, order.guest_count],
    [labels.total, formatMoney(order.amount_total, order.currency, lang)],
    [labels.reservation, labels.statuses[order.booking_status]],
  ];
  return {
    from: process.env.BOOKING_FROM_EMAIL,
    to: [to],
    subject: `KV’s Nest · ${title} · ${order.order_number}`,
    text: [title, note, ...rows.map(([key, value]) => key + ": " + (value ?? "—")), action + ": " + link].join("\n\n"),
    html: `<div style="margin:auto;max-width:520px;padding:28px;background:#faf7f0;color:#49392f;font:15px/1.65 Arial,sans-serif">
      <div style="letter-spacing:2px;font-size:12px">KV’S NEST · CHENGDU</div>
      <h1 style="font:600 26px/1.35 Georgia,serif;color:#582f29">${escape(title)}</h1>
      <p>${escape(note)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows.map(([key, value]) => `<tr><th align="left" style="padding:10px 6px 10px 0;border-top:1px solid #ded5c9">${escape(key)}</th>
        <td align="right" style="padding:10px 0;border-top:1px solid #ded5c9;overflow-wrap:anywhere">${escape(value ?? "—")}</td></tr>`).join("")}
      </table>
      <a href="${escape(link)}" style="display:inline-block;margin:20px 0 0;padding:13px 22px;border-radius:12px;background:#664128;color:white;text-decoration:none">${escape(action)} →</a>
    </div>`,
  };
}

export async function notifyPaidBooking(sessionId, locale) {
  const host = process.env.BOOKING_HOST_EMAIL?.trim();
  if (!host || !process.env.BOOKING_FROM_EMAIL || !process.env.RESEND_API_KEY) {
    throw new Error("Booking email is not configured.");
  }
  const order = await getNotificationOrder(sessionId);
  if (!order) return; // Refunded, completed or cancelled before this delivery.
  const recipients = [];
  if (!order.guest_email_sent_at) recipients.push("guest");
  if (!order.host_email_sent_at && order.booking_status === "needs_confirmation") {
    if (!order.host_review_token || Date.parse(order.host_review_expires_at) <= Date.now()) {
      throw new Error("Host review link unavailable. Check the order in Supabase.");
    }
    recipients.push("host");
  }
  // Wait for both independent attempts before Stripe gets a retryable error.
  const attempts = await Promise.allSettled(recipients.map(async (recipient) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": `booking/${order.stripe_mode}/${order.order_number}/${recipient}`,
      },
      signal: AbortSignal.timeout(6500),
      body: JSON.stringify(message(order, recipient, locale, host)),
    });
    if (!response.ok || !(await response.json()).id) {
      throw new Error(`Resend ${recipient} request failed (${response.status}).`);
    }
    await markMailSent(order.order_number, recipient);
  }));
  const failed = attempts.find((attempt) => attempt.status === "rejected");
  if (failed) throw failed.reason;
}
