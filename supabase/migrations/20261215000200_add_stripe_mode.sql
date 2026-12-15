alter table public.orders
  add column if not exists stripe_mode text;

update public.orders
set stripe_mode = case
  when stripe_checkout_session_id like 'cs_test_%' then 'test'
  when stripe_checkout_session_id like 'cs_live_%' then 'live'
  else 'live'
end
where stripe_mode is null;

alter table public.orders
  alter column stripe_mode set default 'live',
  alter column stripe_mode set not null;

alter table public.orders
  drop constraint if exists orders_stripe_mode_check;

alter table public.orders
  add constraint orders_stripe_mode_check
  check (stripe_mode in ('test', 'live'));
