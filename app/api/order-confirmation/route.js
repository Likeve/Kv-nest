import Stripe from "stripe";
import { findOrderByCheckoutSession, findOrderByNumber, hasSupabaseOrders } from "../../lib/supabase-orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

function noStore(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const sessionId = params.get("session_id") || "";
  const orderNumber = (params.get("order") || "").trim().toUpperCase();

  if (!sessionId && orderNumber) {
    if (!/^KV-[0-9A-F]{20}$/.test(orderNumber)) return noStore({ error: "Invalid order number." }, 400);
    if (!hasSupabaseOrders()) return noStore({ error: "Order lookup is not configured." }, 503);
    try {
      const order = await findOrderByNumber(orderNumber);
      if (!order) return noStore({ error: "Order not found." }, 404);
      return noStore({
        order: {
          orderNumber: order.order_number,
          primaryGuestName: order.primary_guest_name || "",
          checkin: order.checkin_date,
          checkout: order.checkout_date,
          guests: order.guest_count,
          nights: order.nights,
          currency: order.currency,
          total: order.amount_total,
          paymentStatus: order.payment_status,
          bookingStatus: order.booking_status,
          customerTimeZone: order.customer_timezone || "UTC",
          createdAt: order.created_at,
        },
      });
    } catch (error) {
      console.error("Order lookup failed:", error?.status || "unknown status");
      return noStore({ error: "Could not load this order." }, 500);
    }
  }

  if (!process.env.STRIPE_SECRET_KEY) return noStore({ error: "Payment lookup is not configured." }, 503);
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return noStore({ error: "Invalid checkout session." }, 400);

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const metadata = session.metadata || {};
    if (!metadata.order_number) return noStore({ error: "Order details are unavailable." }, 404);

    let storedOrder = null;
    if (hasSupabaseOrders()) {
      try {
        storedOrder = await findOrderByCheckoutSession(session.id);
      } catch (error) {
        console.error("Order confirmation database lookup failed:", {
          status: error?.status || null,
          code: error?.causeCode || error?.code || null,
          supabaseHost: error?.supabaseHost || null,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
    const waitingForWebhook = paid && ["unpaid", "processing"].includes(storedOrder?.payment_status);
    const guestCount = Number.parseInt(metadata.guests, 10);
    const nights = Number.parseInt(metadata.nights, 10);
    return noStore({
      order: {
        orderNumber: metadata.order_number,
        primaryGuestName: metadata.primary_guest_name || "",
        checkin: metadata.checkin || null,
        checkout: metadata.checkout || null,
        guests: Number.isFinite(guestCount) ? guestCount : null,
        nights: Number.isFinite(nights) ? nights : null,
        currency: (session.currency || metadata.currency || "cny").toLowerCase(),
        total: Number.isFinite(session.amount_total) ? session.amount_total : Number.parseInt(metadata.amount_total, 10),
        paymentStatus: waitingForWebhook ? "paid" : storedOrder?.payment_status || (paid ? "paid" : session.status === "expired" ? "expired" : "processing"),
        bookingStatus: waitingForWebhook ? "needs_confirmation" : storedOrder?.booking_status || (paid ? "needs_confirmation" : "awaiting_payment"),
        stripeMode: session.livemode ? "live" : "test",
        customerTimeZone: metadata.customer_timezone || "UTC",
        createdAt: storedOrder?.created_at || new Date(session.created * 1000).toISOString(),
      },
    });
  } catch (error) {
    console.error("Stripe checkout session lookup failed:", {
      type: error?.type || null,
      status: error?.status || null,
      message: error instanceof Error ? error.message : String(error),
    });
    return noStore({ error: "Could not load this order." }, error?.statusCode === 404 ? 404 : 500);
  }
}
