alter table public.orders
  add column if not exists primary_guest_name text;

create index if not exists orders_payer_guest_name_idx
  on public.orders (payer_email, lower(primary_guest_name));
