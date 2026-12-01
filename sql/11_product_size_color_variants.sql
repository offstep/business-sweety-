-- SWEETY Business: disponibilité des pointures et validation des variantes.
alter table public.option_values
  add column if not exists is_available boolean not null default true;

-- Ajouter les pointures 37 à 46 à chaque produit existant.
insert into public.option_types (product_id, name, kind, position)
select p.id, 'Pointure', 'button', 0
from public.products p
where not exists (
  select 1 from public.option_types ot
  where ot.product_id = p.id and lower(ot.name) = 'pointure'
);

insert into public.option_values (option_type_id, label, position)
select ot.id, gs.n::text, gs.n
from public.option_types ot
cross join generate_series(37, 46) as gs(n)
where lower(ot.name) = 'pointure'
  and not exists (
    select 1 from public.option_values ov
    where ov.option_type_id = ot.id and ov.label = gs.n::text
  );

-- Les pointures hors plage sont conservées mais désactivées : elles restent visibles et grisées.
update public.option_values ov
set is_available = false
from public.option_types ot
where ov.option_type_id = ot.id
  and lower(ot.name) = 'pointure'
  and ov.label !~ '^(37|38|39|40|41|42|43|44|45|46)$';

-- Préparer automatiquement les pointures pour chaque nouveau produit.
create or replace function public.add_default_sneaker_sizes()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_type uuid;
begin
  insert into public.option_types(product_id, name, kind, position)
  values (new.id, 'Pointure', 'button', 0)
  on conflict do nothing
  returning id into v_type;

  if v_type is null then
    select id into v_type
    from public.option_types
    where product_id = new.id and lower(name) = 'pointure'
    order by position limit 1;
  end if;

  insert into public.option_values(option_type_id, label, position)
  select v_type, n::text, n
  from generate_series(37,46) as n
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists products_default_sneaker_sizes on public.products;
create trigger products_default_sneaker_sizes
after insert on public.products
for each row execute function public.add_default_sneaker_sizes();

-- Vérifier côté base de données qu'une commande ne contient pas une variante désactivée.
create or replace function public.reject_unavailable_product_options()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_choice record;
begin
  if new.product_id is null or new.options is null or jsonb_typeof(new.options) <> 'object' then
    return new;
  end if;

  for v_choice in select key, value from jsonb_each_text(new.options)
  loop
    if exists (
      select 1
      from public.option_types ot
      join public.option_values ov on ov.option_type_id = ot.id
      where ot.product_id = new.product_id
        and lower(ot.name) = lower(v_choice.key)
        and ov.label = v_choice.value
        and ov.is_available = false
    ) then
      raise exception 'La variante % n’est plus disponible pour ce produit.', v_choice.value;
    end if;
  end loop;

  return new;
end;
$$;

drop trigger if exists order_items_available_options on public.order_items;
create trigger order_items_available_options
before insert or update of product_id, options on public.order_items
for each row execute function public.reject_unavailable_product_options();
