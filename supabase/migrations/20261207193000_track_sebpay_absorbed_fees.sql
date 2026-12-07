-- Record the SebPay payment costs absorbed by Sweety.
-- These values are written only after SebPay confirms an approved payment.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_provider text,
  ADD COLUMN IF NOT EXISTS payment_fee_rate numeric(6,5),
  ADD COLUMN IF NOT EXISTS payment_fee_amount integer,
  ADD COLUMN IF NOT EXISTS payment_net_amount integer;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_fee_rate_check
    CHECK (payment_fee_rate IS NULL OR (payment_fee_rate >= 0 AND payment_fee_rate <= 1)),
  ADD CONSTRAINT orders_payment_fee_amount_check
    CHECK (payment_fee_amount IS NULL OR payment_fee_amount >= 0),
  ADD CONSTRAINT orders_payment_net_amount_check
    CHECK (payment_net_amount IS NULL OR payment_net_amount >= 0);
