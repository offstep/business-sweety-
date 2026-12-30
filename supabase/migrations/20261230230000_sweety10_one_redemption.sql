create table if not exists public.promo_code_redemptions (
  id uuid primary key default gen_random_uuid(),
  promo_code_id uuid not null references public.promo_codes(id) on delete restrict,
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  constraint promo_code_redemptions_once_per_customer unique (promo_code_id, customer_id)
);
alter table public.promo_code_redemptions enable row level security;
revoke all on public.promo_code_redemptions from anon, authenticated;

create or replace function public.record_promo_code_redemption()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if new.promo_code_id is not null then
    begin
      insert into public.promo_code_redemptions (promo_code_id, customer_id, order_id)
      values (new.promo_code_id, new.customer_id, new.id);
    exception when unique_violation then
      raise exception 'Ce code de réduction a déjà été utilisé par ce client.';
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_record_promo_code_redemption on public.orders;
create trigger trg_record_promo_code_redemption
after insert on public.orders
for each row execute function public.record_promo_code_redemption();
