import { findOrder, hasSupabaseOrders, maskEmail } from "../../lib/supabase-orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function noStore(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request) {
  if (!hasSupabaseOrders()) {
    return noStore({ code: "ORDER_LOOKUP_NOT_CONFIGURED" }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return noStore({ code: "INVALID_REQUEST" }, 400);
  }

  const orderNumber = String(body?.orderNumber || "").trim().toUpperCase();
  const email = String(body?.email || "").trim().toLowerCase();
  const primaryGuestName = String(body?.primaryGuestName || "").trim().replace(/\s+/gu, " ");
  if (
    (orderNumber && !/^KV-[0-9A-F]{20}$/.test(orderNumber)) ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    (!orderNumber && !primaryGuestName) ||
    (primaryGuestName && (primaryGuestName.length < 2 || primaryGuestName.length > 100))
  ) {
    return noStore({ code: "INVALID_REQUEST" }, 400);
  }

  try {
    const order = await findOrder(orderNumber || null, email, primaryGuestName || null);
    if (!order) return noStore({ code: "ORDER_NOT_FOUND" }, 404);

    return noStore({
      order: {
        orderNumber: order.order_number,
        stripeMode: order.stripe_mode,
        customerTimeZone: order.customer_timezone,
        payerEmail: maskEmail(order.payer_email),
        checkin: order.checkin_date,
        checkout: order.checkout_date,
        guests: order.guest_count,
        nights: order.nights,
        currency: order.currency,
        total: order.amount_total,
        paymentStatus: order.payment_status,
        bookingStatus: order.booking_status,
        createdAt: order.created_at,
      },
    });
  } catch (error) {
    console.error("Order lookup failed:", error?.status || "unknown status");
    return noStore({ code: "ORDER_LOOKUP_FAILED" }, 500);
  }
}
