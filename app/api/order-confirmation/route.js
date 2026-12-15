import Stripe from "stripe";
import { findOrderByCheckoutSession, hasSupabaseOrders } from "../../lib/supabase-orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

function noStore(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(request) {
  if (!process.env.STRIPE_SECRET_KEY) return noStore({ error: "Payment lookup is not configured." }, 503);

  const sessionId = new URL(request.url).searchParams.get("session_id") || "";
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
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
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
        paymentStatus: storedOrder?.payment_status || (paid ? "paid" : session.status === "expired" ? "expired" : "processing"),
        bookingStatus: storedOrder?.booking_status || (paid ? "needs_confirmation" : "awaiting_payment"),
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
