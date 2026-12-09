-- Security hardening for advertising views and internal-only trigger/scheduler functions.
-- Safe to re-apply; storefront-facing ads_live remains readable under the ads table RLS policy.

alter view public.ads_live set (security_invoker = true);

create or replace view public.ad_stats
with (security_invoker = true)
as
select
  a.id as ad_id,
  a.business_name,
  count(*) filter (where e.type = 'impression') as impressions,
  count(*) filter (where e.type = 'click') as clicks,
  round(
    100.0 * (count(*) filter (where e.type = 'click'))::numeric
    / nullif((count(*) filter (where e.type = 'impression'))::numeric, 0),
    2
  ) as ctr_percent
from public.ads a
left join public.ad_events e on e.ad_id = a.id
where public.is_admin()
group by a.id, a.business_name;

-- Pin SECURITY DEFINER/search-path behavior to trusted schemas.
alter function public.handle_new_user() set search_path = pg_catalog, public;
alter function public.is_admin() set search_path = pg_catalog, public;
alter function public.expire_ads() set search_path = pg_catalog, public;

-- These are invoked by database triggers/events or trusted schedulers, never by API clients.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.validate_order_item_variant_size_availability() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
revoke all on function public.expire_ads() from public, anon, authenticated;

-- Orders are created through the trusted checkout Edge Function using service_role.
revoke all on function public.create_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;

-- Legacy order lookup returns customer contact/address data; keep it off the public API.
revoke all on function public.get_order(text, text) from public, anon, authenticated;
grant execute on function public.get_order(text, text) to service_role;
