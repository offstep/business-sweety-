alter table public.option_values
  add column if not exists image_ids uuid[] not null default '{}'::uuid[];

-- Preserve existing single-photo assignments when upgrading.
update public.option_values
set image_ids = array[image_id]
where image_id is not null
  and coalesce(cardinality(image_ids), 0) = 0;
