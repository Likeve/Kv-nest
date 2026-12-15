-- Run before enabling the booking mailer. Only the server reads review tokens.
alter table public.orders
  add column if not exists guest_email_sent_at timestamptz,
  add column if not exists host_email_sent_at timestamptz,
  add column if not exists host_review_token uuid,
  add column if not exists host_review_expires_at timestamptz,
  add column if not exists confirmed_at timestamptz;

create unique index if not exists orders_host_review_token_idx
  on public.orders (host_review_token) where host_review_token is not null;

-- Checkout creation and Stripe deliveries can arrive out of order. Keep
-- terminal decisions intact, including when an event is retried days later.
create or replace function public.guard_booking_state()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if old.payment_status = 'refunded'
       or (old.payment_status = 'partially_refunded' and new.payment_status <> 'refunded')
       or (old.payment_status = 'paid' and new.payment_status not in ('paid','refunded','partially_refunded'))
       or (old.payment_status in ('failed','expired') and new.payment_status in ('processing','unpaid'))
       or (old.payment_status = 'processing' and new.payment_status = 'unpaid') then
      return null;
    end if;
    if old.booking_status in ('confirmed','cancelled','completed')
       and new.booking_status in ('needs_confirmation','awaiting_payment') then
      new.booking_status := old.booking_status;
    end if;
  end if;

  if new.payment_status = 'paid' and new.booking_status = 'needs_confirmation' then
    if new.host_review_token is null then
      new.host_review_token := gen_random_uuid();
      new.host_review_expires_at := now() + interval '7 days';
    end if;
  else
    new.host_review_token := null;
    new.host_review_expires_at := null;
  end if;
  if new.booking_status = 'confirmed' and new.confirmed_at is null then
    new.confirmed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_booking_state on public.orders;
create trigger orders_guard_booking_state
  before insert or update of payment_status, booking_status on public.orders
  for each row execute function public.guard_booking_state();
