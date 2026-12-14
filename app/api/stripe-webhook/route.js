import Stripe from "stripe";
import {
  hasSupabaseOrders,
  orderRecordFromCheckoutSession,
  updateOrderPaymentStatus,
  upsertOrder,
} from "../../lib/supabase-orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

export async function POST(request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret || !process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch {
    return Response.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  if (!hasSupabaseOrders()) {
    return Response.json({ error: "Order storage is not configured." }, { status: 503 });
  }

  try {
    if ([
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
      "checkout.session.async_payment_failed",
      "checkout.session.expired",
    ].includes(event.type)) {
      const session = event.data.object;
      let overrides = {};
      if (event.type === "checkout.session.async_payment_succeeded") {
        overrides = { paymentStatus: "paid", bookingStatus: "needs_confirmation" };
      } else if (event.type === "checkout.session.async_payment_failed") {
        overrides = { paymentStatus: "failed", bookingStatus: "awaiting_payment" };
      } else if (event.type === "checkout.session.expired") {
        overrides = { paymentStatus: "expired", bookingStatus: "awaiting_payment" };
      }

      const record = orderRecordFromCheckoutSession(session, overrides);
      if (record) await upsertOrder(record);
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object;
      const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (paymentIntentId) {
        const status = charge.amount_refunded < charge.amount ? "partially_refunded" : "refunded";
        await updateOrderPaymentStatus(paymentIntentId, status);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook order sync failed:", error?.status || "unknown status");
    return Response.json({ error: "Could not sync the order." }, { status: 500 });
  }
}
