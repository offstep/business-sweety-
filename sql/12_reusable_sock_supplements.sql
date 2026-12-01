-- Shared sock supplement templates. Each active template is mirrored into each product's
-- existing supplements rows, keeping create_order validation and order snapshots compatible.

create table if not exists public.supplement_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price integer not null default 0 check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.supplement_template_option_types (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.supplement_templates(id) on delete cascade,
  name text not null,
  values text[] not null default '{}',
  position integer not null default 0
);
alter table public.supplements add column if not exists template_id uuid references public.supplement_templates(id) on delete set null;
create unique index if not exists supplements_product_template_unique on public.supplements(product_id,template_id) where template_id is not null;
create unique index if not exists supplement_option_types_supplement_name_unique on public.supplement_option_types(supplement_id,name);
create index if not exists supplement_templates_active_idx on public.supplement_templates(is_active);

alter table public.supplement_templates enable row level security;
alter table public.supplement_template_option_types enable row level security;
drop policy if exists "public read active supplement templates" on public.supplement_templates;
create policy "public read active supplement templates" on public.supplement_templates for select to anon,authenticated using (is_active);
drop policy if exists "admin manage supplement templates" on public.supplement_templates;
create policy "admin manage supplement templates" on public.supplement_templates for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "public read active supplement template options" on public.supplement_template_option_types;
create policy "public read active supplement template options" on public.supplement_template_option_types for select to anon,authenticated using (exists(select 1 from public.supplement_templates t where t.id=template_id and t.is_active));
drop policy if exists "admin manage supplement template options" on public.supplement_template_option_types;
create policy "admin manage supplement template options" on public.supplement_template_option_types for all to authenticated using (is_admin()) with check (is_admin());
grant select on public.supplement_templates,public.supplement_template_option_types to anon,authenticated;
grant insert,update,delete on public.supplement_templates,public.supplement_template_option_types to authenticated;

create or replace function public.sync_supplement_template_to_products()
returns trigger language plpgsql security definer set search_path=public as $$
declare p record;
begin
  if tg_op='DELETE' then
    delete from public.supplements where template_id=old.id;
    return old;
  end if;
  update public.supplements set name=new.name,description=new.description,price=new.price,
    image_url=new.image_url,is_active=new.is_active,is_required=false where template_id=new.id;
  if tg_op='INSERT' or (tg_op='UPDATE' and old.is_active=false and new.is_active=true) then
    for p in select id from public.products loop
      insert into public.supplements(product_id,template_id,name,description,price,image_url,is_required,is_active)
      values(p.id,new.id,new.name,new.description,new.price,new.image_url,false,new.is_active)
      on conflict do nothing;
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists sync_supplement_template_to_products on public.supplement_templates;
create trigger sync_supplement_template_to_products after insert or update or delete on public.supplement_templates
for each row execute function public.sync_supplement_template_to_products();

create or replace function public.sync_supplement_template_option_to_products()
returns trigger language plpgsql security definer set search_path=public as $$
declare s record;
begin
  if tg_op='DELETE' then
    delete from public.supplement_option_types where supplement_id in
      (select id from public.supplements where template_id=old.template_id) and name=old.name;
    return old;
  end if;
  for s in select id from public.supplements where template_id=new.template_id loop
    insert into public.supplement_option_types(supplement_id,name,values) values(s.id,new.name,new.values)
    on conflict (supplement_id,name) do update set values=excluded.values;
  end loop;
  return new;
end $$;
drop trigger if exists sync_supplement_template_option_to_products on public.supplement_template_option_types;
create trigger sync_supplement_template_option_to_products after insert or update or delete on public.supplement_template_option_types
for each row execute function public.sync_supplement_template_option_to_products();

create or replace function public.copy_supplement_templates_to_new_product()
returns trigger language plpgsql security definer set search_path=public as $$
declare t record; s_id uuid; o record;
begin
  for t in select * from public.supplement_templates where is_active loop
    insert into public.supplements(product_id,template_id,name,description,price,image_url,is_required,is_active)
    values(new.id,t.id,t.name,t.description,t.price,t.image_url,false,true)
    on conflict do nothing returning id into s_id;
    if s_id is not null then
      for o in select * from public.supplement_template_option_types where template_id=t.id order by position loop
        insert into public.supplement_option_types(supplement_id,name,values) values(s_id,o.name,o.values);
      end loop;
    end if;
    s_id:=null;
  end loop;
  return new;
end $$;
drop trigger if exists copy_supplement_templates_to_new_product on public.products;
create trigger copy_supplement_templates_to_new_product after insert on public.products
for each row execute function public.copy_supplement_templates_to_new_product();

insert into public.supplement_templates(name,description,price,is_active)
select 'Chaussettes courtes','Chaussettes courtes en supplément',500,true
where not exists(select 1 from public.supplement_templates where name='Chaussettes courtes');
insert into public.supplement_templates(name,description,price,is_active)
select 'Chaussettes longues','Chaussettes longues en supplément',1000,true
where not exists(select 1 from public.supplement_templates where name='Chaussettes longues');

insert into public.supplement_template_option_types(template_id,name,values,position)
select id,'Couleur',array['Blanc','Noir','Gris'],0 from public.supplement_templates t
where name='Chaussettes courtes' and not exists(select 1 from public.supplement_template_option_types o where o.template_id=t.id and o.name='Couleur');
insert into public.supplement_template_option_types(template_id,name,values,position)
select id,'Couleur',array['Blanc','Noir','Gris'],0 from public.supplement_templates t
where name='Chaussettes longues' and not exists(select 1 from public.supplement_template_option_types o where o.template_id=t.id and o.name='Couleur');
insert into public.supplement_template_option_types(template_id,name,values,position)
select id,'Marque',array['Jordan','New Balance','Adidas','Nike'],1 from public.supplement_templates t
where name='Chaussettes longues' and not exists(select 1 from public.supplement_template_option_types o where o.template_id=t.id and o.name='Marque');

insert into public.supplements(product_id,template_id,name,description,price,image_url,is_required,is_active)
select p.id,t.id,t.name,t.description,t.price,t.image_url,false,true from public.products p cross join public.supplement_templates t
where t.is_active on conflict do nothing;
insert into public.supplement_option_types(supplement_id,name,values)
select s.id,o.name,o.values from public.supplements s join public.supplement_template_option_types o on o.template_id=s.template_id
where not exists(select 1 from public.supplement_option_types x where x.supplement_id=s.id and x.name=o.name);
