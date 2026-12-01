-- Store one image URL per supplement option value (e.g. each sock color).
alter table public.supplement_template_option_types
  add column if not exists value_images jsonb not null default '{}'::jsonb;
alter table public.supplement_option_types
  add column if not exists value_images jsonb not null default '{}'::jsonb;

create or replace function public.sync_supplement_template_option_to_products()
returns trigger language plpgsql security invoker set search_path=public as $$
declare s record;
begin
  if tg_op='DELETE' then
    delete from public.supplement_option_types
    where supplement_id in (select id from public.supplements where template_id=old.template_id)
      and name=old.name;
    return old;
  end if;
  for s in select id from public.supplements where template_id=new.template_id loop
    insert into public.supplement_option_types(supplement_id,name,values,value_images)
    values(s.id,new.name,new.values,new.value_images)
    on conflict (supplement_id,name) do update
      set values=excluded.values, value_images=excluded.value_images;
  end loop;
  return new;
end $$;

create or replace function public.copy_supplement_templates_to_new_product()
returns trigger language plpgsql security invoker set search_path=public as $$
declare t record; s_id uuid; o record;
begin
  for t in select * from public.supplement_templates where is_active loop
    insert into public.supplements(product_id,template_id,name,description,price,image_url,is_required,is_active)
    values(new.id,t.id,t.name,t.description,t.price,t.image_url,false,true)
    on conflict do nothing returning id into s_id;
    if s_id is not null then
      for o in select * from public.supplement_template_option_types where template_id=t.id order by position loop
        insert into public.supplement_option_types(supplement_id,name,values,value_images)
        values(s_id,o.name,o.values,o.value_images);
      end loop;
    end if;
    s_id:=null;
  end loop;
  return new;
end $$;
