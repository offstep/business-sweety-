insert into public.promo_codes
  (code, discount_percent, discount_amount, min_amount, max_uses, starts_at, ends_at, is_active)
values
  ('SWEETY10', 15, null, 0, null, null, null, true)
on conflict (code) do update set
  discount_percent = excluded.discount_percent,
  discount_amount = null,
  min_amount = 0,
  max_uses = null,
  starts_at = null,
  ends_at = null,
  is_active = true;
