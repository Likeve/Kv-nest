# Kv-nest

A multilingual Next.js site for Kv’s nest in Chengdu.

## Order lookup setup

1. Apply both SQL migrations in `supabase/migrations/` to the Supabase project, in filename order.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Keep the service-role key private; never expose it through a `NEXT_PUBLIC_` variable.
3. In Stripe, add a webhook endpoint at `/api/stripe-webhook` and subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, and `charge.refunded`.
4. Set the endpoint secret as `STRIPE_WEBHOOK_SECRET` alongside the existing `STRIPE_SECRET_KEY`.

The navigation search icon opens the order lookup. Customers enter their payment email and either the primary guest name or the order number. If all three are entered, all three must match; no email verification code is sent. The checkout form collects the primary guest name and payment email, and pre-fills the Stripe checkout email. Payment status is synced from Stripe webhooks; reservation confirmation remains a separate host-confirmed status.
