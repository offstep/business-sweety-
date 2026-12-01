-- Pointure availability is scoped to each shoe color.
create table if not exists public.product_variant_size_availability (
  product_id uuid not null references public.products(id) on delete cascade,
  color_value_id uuid not null references public.option_values(id) on delete cascade,
  size_value_id uuid not null references public.option_values(id) on delete cascade,
  is_available boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (color_value_id,size_value_id)
);
alter table public.product_variant_size_availability enable row level security;
drop policy if exists "public read variant size availability" on public.product_variant_size_availability;
create policy "public read variant size availability" on public.product_variant_size_availability for select using (true);
drop policy if exists "admin manage variant size availability" on public.product_variant_size_availability;
create policy "admin manage variant size availability" on public.product_variant_size_availability for all using (public.is_admin()) with check (public.is_admin());
grant select on public.product_variant_size_availability to anon, authenticated;
grant insert,update,delete on public.product_variant_size_availability to authenticated;

create or replace function public.sync_product_variant_size_availability()
returns trigger language plpgsql security invoker set search_path=public as $$
declare v_product uuid; v_color_type uuid; v_size_type uuid;
begin
  if tg_op='DELETE' then return old; end if;
  select product_id into v_product from public.option_types where id=new.option_type_id;
  select id into v_color_type from public.option_types where product_id=v_product and lower(name) like '%couleur%' limit 1;
  select id into v_size_type from public.option_types where product_id=v_product and lower(name) like '%pointure%' limit 1;
  if v_color_type is not null and v_size_type is not null then
    insert into public.product_variant_size_availability(product_id,color_value_id,size_value_id,is_available)
    select v_product,c.id,z.id,(z.is_available is distinct from false)
    from public.option_values c cross join public.option_values z
    where c.option_type_id=v_color_type and z.option_type_id=v_size_type
    on conflict (color_value_id,size_value_id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists option_values_sync_variant_size_availability on public.option_values;
create trigger option_values_sync_variant_size_availability after insert on public.option_values
for each row execute function public.sync_product_variant_size_availability();

create or replace function public.validate_order_item_variant_size_availability()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_color text; v_size text; v_color_type uuid; v_size_type uuid; v_color_id uuid; v_size_id uuid; v_ok boolean;
begin
  select value into v_color from jsonb_each_text(coalesce(new.options,'{}'::jsonb)) where lower(key) like '%couleur%' limit 1;
  select value into v_size from jsonb_each_text(coalesce(new.options,'{}'::jsonb)) where lower(key) like '%pointure%' limit 1;
  if v_color is null or v_size is null then return new; end if;
  select id into v_color_type from public.option_types where product_id=new.product_id and lower(name) like '%couleur%' limit 1;
  select id into v_size_type from public.option_types where product_id=new.product_id and lower(name) like '%pointure%' limit 1;
  if v_color_type is null or v_size_type is null then return new; end if;
  select id into v_color_id from public.option_values where option_type_id=v_color_type and label=v_color;
  select id into v_size_id from public.option_values where option_type_id=v_size_type and label=v_size;
  if v_color_id is null or v_size_id is null then return new; end if;
  select is_available into v_ok from public.product_variant_size_availability
    where color_value_id=v_color_id and size_value_id=v_size_id;
  if v_ok is false then raise exception 'Cette couleur n''est pas disponible dans la pointure %.',v_size; end if;
  return new;
end $$;
drop trigger if exists order_items_validate_variant_size_availability on public.order_items;
create trigger order_items_validate_variant_size_availability before insert or update on public.order_items
for each row execute function public.validate_order_item_variant_size_availability();

insert into public.product_variant_size_availability(product_id,color_value_id,size_value_id,is_available)
select ct.product_id,c.id,z.id,(z.is_available is distinct from false)
from public.option_types ct join public.option_types st on st.product_id=ct.product_id
join public.option_values c on c.option_type_id=ct.id join public.option_values z on z.option_type_id=st.id
where lower(ct.name) like '%couleur%' and lower(st.name) like '%pointure%'
on conflict (color_value_id,size_value_id) do nothing;
