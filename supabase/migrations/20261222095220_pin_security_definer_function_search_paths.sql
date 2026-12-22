-- Pin SECURITY DEFINER routines to trusted schemas.
-- Keep the public schema for application tables and pg_catalog first for built-ins.
alter function public.admin_set_order_status(uuid, text) set search_path = pg_catalog, public;
alter function public.create_order(jsonb) set search_path = pg_catalog, public;
alter function public.record_ad_event(uuid, text) set search_path = pg_catalog, public;
