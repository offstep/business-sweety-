-- Apply eligible product promotions independently at checkout.
-- This keeps mixed carts consistent with the storefront: each promotion
-- discounts only the products linked to it, and distinct eligible groups
-- can receive their own promotion in the same order.
do $$
declare
  src text;
  old_fragment text := 'if v_val > v_best then v_best := v_val; v_promo := pr.id; end if;';
  new_fragment text := 'v_best := v_best + v_val; if v_promo is null then v_promo := pr.id; end if;';
begin
  select pg_get_functiondef('public.create_order(jsonb)'::regprocedure) into src;
  if position(old_fragment in src) = 0 then
    raise exception 'Expected promotion calculation fragment was not found';
  end if;
  src := replace(src, old_fragment, new_fragment);
  execute src;
end $$;
