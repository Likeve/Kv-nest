import { reviewBooking } from "../../lib/supabase-orders.js";

function respond(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!["preview", "confirm"].includes(body?.action) ||
      typeof body.token !== "string" ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(body.token)) {
    return respond({ error: "invalid" }, 400);
  }
  try {
    const order = await reviewBooking(body.token, body.action === "confirm");
    if (!order) return respond({ error: "unavailable" }, 410);
    return respond({ order });
  } catch (error) {
    console.error("Booking review failed", error?.status || "unavailable");
    return respond({ error: "retry" }, 503);
  }
}
