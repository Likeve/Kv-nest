create table if not exists public.orders (
  order_number text primary key check (order_number ~ '^KV-[0-9A-F]{20}$'),
  stripe_checkout_session_id text not null unique,
  stripe_payment_intent_id text unique,
  payer_email text check (payer_email is null or payer_email = lower(payer_email)),
  checkin_date date,
  checkout_date date,
  guest_count integer not null default 1 check (guest_count > 0),
  nights integer check (nights is null or nights > 0),
  currency text not null default 'cny' check (char_length(currency) = 3),
  amount_total bigint check (amount_total is null or amount_total >= 0),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'processing', 'paid', 'failed', 'expired', 'refunded', 'partially_refunded')),
  booking_status text not null default 'awaiting_payment'
    check (booking_status in ('awaiting_payment', 'needs_confirmation', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_payer_email_idx on public.orders (payer_email);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant all on public.orders to service_role;
