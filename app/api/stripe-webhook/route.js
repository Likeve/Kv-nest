import { notifyPaidBooking } from "../../lib/booking-mail.js";
import Stripe from "stripe";
import {
  hasSupabaseOrders,
  orderRecordFromCheckoutSession,
  updateOrderPaymentStatus,
  upsertOrder,
} from "../../lib/supabase-orders.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

export async function POST(request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecrets = [
    process.env.STRIPE_WEBHOOK_SECRET_TEST,
    process.env.STRIPE_WEBHOOK_SECRET_LIVE,
    process.env.STRIPE_WEBHOOK_SECRET,
  ].filter((secret, index, all) => secret && all.indexOf(secret) === index);
  if (!signature || webhookSecrets.length === 0 || !process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  let event;
  const payload = await request.text();
  let verificationError;
  for (const secret of webhookSecrets) {
    try {
      event = stripe.webhooks.constructEvent(payload, signature, secret);
      break;
    } catch (error) {
      verificationError = error;
    }
  }
  if (!event) {
    console.error("Stripe webhook signature verification failed:", {
      message: verificationError instanceof Error ? verificationError.message : String(verificationError),
    });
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
      if (record) {
        await upsertOrder(record);
        // Only signed, successful payment events may initiate delivery.
        if (record.payment_status === "paid") {
          await notifyPaidBooking(session.id, session.metadata?.guest_locale);
        }
      }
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
    console.error("Stripe webhook order sync failed:", {
      eventType: event.type,
      eventId: event.id,
      status: error?.status || null,
      code: error?.causeCode || error?.code || null,
      supabaseHost: error?.supabaseHost || null,
      message: error instanceof Error ? error.message : String(error),
    });
    return Response.json({ error: "Could not sync the order." }, { status: 500 });
  }
}
