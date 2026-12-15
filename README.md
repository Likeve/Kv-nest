# Kv-nest

A multilingual Next.js site for Kv’s nest in Chengdu.

## Order lookup setup

1. Apply all SQL migrations in `supabase/migrations/` to the Supabase project, in filename order.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Keep the service-role key private; never expose it through a `NEXT_PUBLIC_` variable.
3. In Stripe, create webhook endpoints for both Test and Live modes at `https://<your-domain>/api/stripe-webhook`. Subscribe each endpoint to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, and `charge.refunded`.
4. Set their signing secrets in Vercel Production as `STRIPE_WEBHOOK_SECRET_TEST` and `STRIPE_WEBHOOK_SECRET_LIVE`. The legacy `STRIPE_WEBHOOK_SECRET` remains a fallback for a single endpoint. The webhook accepts both mode-specific secrets and records `stripe_mode` as `test` or `live` in Supabase.

The navigation search icon opens the order lookup. Customers enter their payment email and either the primary guest name or the order number. If all three are entered, all three must match; no email verification code is sent. The checkout form collects the primary guest name and payment email, and pre-fills the Stripe checkout email. Order timestamps remain absolute instants; Supabase sessions display them in Asia/Shanghai, while the order lookup displays the placed time in the customer’s time zone captured during checkout. Payment status is synced from Stripe webhooks; reservation confirmation remains a separate host-confirmed status.
