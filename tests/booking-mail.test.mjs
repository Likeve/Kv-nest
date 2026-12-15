import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";

test("signed Stripe events deliver separately, retry missing mail, and require an explicit host decision", async (t) => {
  Object.assign(process.env, {
    SUPABASE_URL: "https://db.invalid", SUPABASE_SERVICE_ROLE_KEY: "fixture",
    STRIPE_SECRET_KEY: "sk_test_fixture", STRIPE_WEBHOOK_SECRET: "fixture",
    RESEND_API_KEY: "fixture", BOOKING_FROM_EMAIL: "sender@example.com",
    BOOKING_HOST_EMAIL: "host@example.com", BOOKING_TEST_GUEST_EMAIL: "test@example.com",
    BOOKING_SITE_URL: "https://www.kvnest.life",
  });
  const { POST: webhook } = await import("../app/api/stripe-webhook/route.js");
  const { POST: review } = await import("../app/api/host-confirmation/route.js");
  const token = "aaaabbbb-1234-4567-89ab-0123456789ab";
  const orders = new Map();
  const attempts = [];
  let rejectHost = true;

  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(input);
    const body = init.body && JSON.parse(init.body);
    if (url.href === "https://api.resend.com/emails") {
      attempts.push({ ...body, key: init.headers["Idempotency-Key"] });
      if (rejectHost && body.to.includes("host@example.com")) return new Response(null, { status: 503 });
      return Response.json({ id: "mock" });
    }
    assert.equal(url.origin, "https://db.invalid");
    if (init.method === "POST") {
      const old = orders.get(body.order_number);
      orders.set(body.order_number, {
        host_review_token: token, host_review_expires_at: new Date(Date.now() + 3600000).toISOString(),
        ...old, ...body,
      });
      return new Response(null, { status: 201 });
    }
    const rows = [...orders.values()].filter((row) => {
      for (const [key, value] of url.searchParams) {
        if (value.startsWith("eq.") && row[key] !== value.slice(3)) return false;
        if (value.startsWith("gt.") && row[key] <= value.slice(3)) return false;
      }
      return true;
    });
    if (init.method === "PATCH") rows.forEach((row) => Object.assign(row, body));
    return Response.json(rows);
  });

  const stripe = new Stripe("sk_test_fixture");
  const session = {
    id: "cs_live_example", livemode: true, payment_status: "unpaid", amount_total: 18900,
    currency: "usd", customer_email: "guest@example.com",
    metadata: { order_number: "KV-0123456789ABCDEFABCD", guest_locale: "zh-CN", primary_guest_name: "Li",
      checkin: "2027-02-02", checkout: "2027-02-05", guests: "2", nights: "3" },
  };
  function deliver(type) {
    const payload = JSON.stringify({ type, data: { object: session } });
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: "fixture" });
    return webhook(new Request("https://site.invalid", {
      method: "POST", body: payload, headers: { "stripe-signature": signature },
    }));
  }
  const act = (action, value = token) => review(new Request("https://site.invalid", {
    method: "POST", body: JSON.stringify({ token: value, action }),
  }));

  assert.equal((await deliver("checkout.session.completed")).status, 200);
  assert.equal(attempts.length, 0);
  session.payment_status = "paid";
  assert.equal((await deliver("checkout.session.async_payment_succeeded")).status, 500);
  rejectHost = false;
  assert.equal((await deliver("checkout.session.completed")).status, 200);
  assert.equal((await deliver("checkout.session.completed")).status, 200);
  assert.deepEqual(attempts.map((mail) => mail.to[0]), ["guest@example.com", "host@example.com", "host@example.com"]);
  assert.equal(attempts[1].key, attempts[2].key);
  assert.match(attempts[0].text, /付款成功.*|待房东确认/);
  assert.match(attempts[0].html, /189\.00/);
  assert.ok(!JSON.stringify(attempts[0]).includes(token));
  assert.ok(attempts[1].text.includes("/host/confirm#" + token));
  const row = orders.get(session.metadata.order_number);
  assert.equal((await act("preview")).status, 200);
  assert.equal(row.booking_status, "needs_confirmation");
  assert.equal((await act("confirm", session.metadata.order_number)).status, 400);
  row.payment_status = "refunded";
  assert.equal((await act("confirm")).status, 410);
  row.payment_status = "paid";
  assert.equal((await act("confirm")).status, 200);
  assert.equal(row.booking_status, "confirmed");
  assert.equal((await act("confirm")).status, 410);

  session.id = "cs_test_example";
  session.livemode = false;
  session.metadata.order_number = "KV-0123456789ABCDEFABCE";
  assert.equal((await deliver("checkout.session.completed")).status, 200);
  assert.deepEqual(attempts.slice(3).map((mail) => mail.to[0]), ["test@example.com", "host@example.com"]);
  assert.ok(attempts.slice(3).every((mail) => mail.subject.includes("[TEST]")));
});
