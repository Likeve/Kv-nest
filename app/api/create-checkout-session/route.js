import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd"]);

function toMinorUnits(amount, currency) {
  const factor = ZERO_DECIMAL.has(String(currency).toLowerCase()) ? 1 : 100;
  return Math.round(amount * factor);
}

export async function POST(req) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local." }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { checkin, checkout, guests, nights, base, services } = body;
    const currency = String(body.currency || process.env.STRIPE_CURRENCY || "cny").toLowerCase();

    if (!/^[a-z]{3}$/.test(currency)) {
      return Response.json({ error: "Invalid currency." }, { status: 400 });
    }
    if (!checkin || !checkout || !Number.isFinite(nights) || nights < 1 || !Number.isFinite(base) || base <= 0) {
      return Response.json({ error: "Invalid booking details." }, { status: 400 });
    }

    // NOTE: amounts arrive pre-converted by the client using the same FX source used for the on-screen price.
    // Before going live, recompute totals server-side from a price catalog to prevent price tampering.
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

    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/?payment=success`,
      cancel_url: `${origin}/?payment=cancelled`,
      metadata: {
        checkin: String(checkin),
        checkout: String(checkout),
        guests: String(guests || 1),
        currency,
      },
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return Response.json({ error: err?.message || "Could not start checkout." }, { status: 500 });
  }
}
