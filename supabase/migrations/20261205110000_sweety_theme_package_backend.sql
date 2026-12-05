-- Sweety theme package registry and isolated asset storage.
-- Theme packages are declarative JSON only; executable JS/HTML is never evaluated.
create table if not exists public.store_themes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 1 and 80),
  version text not null check (char_length(version) between 1 and 32),
  schema_version integer not null default 1 check (schema_version = 1),
  manifest jsonb not null,
  assets_prefix text not null unique,
  status text not null default 'installed' check (status in ('installed', 'active', 'archived')),
  installed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_themes_manifest_object check (jsonb_typeof(manifest) = 'object'),
  constraint store_themes_manifest_version check (manifest->>'schemaVersion' = '1'),
  constraint store_themes_manifest_sections check (
    case when jsonb_typeof(manifest->'sections') = 'array'
      then jsonb_array_length(manifest->'sections') <= 80 else false end
  ),
  constraint store_themes_no_executable_payload check (
    not (manifest ? 'scripts') and not (manifest ? 'javascript') and not (manifest ? 'html')
  )
);
create unique index if not exists store_themes_one_active_idx on public.store_themes ((status)) where status = 'active';
alter table public.store_themes enable row level security;
grant select on public.store_themes to anon, authenticated;
grant insert, update, delete on public.store_themes to authenticated;

drop policy if exists "Public can read active Sweety themes" on public.store_themes;
create policy "Public can read active Sweety themes" on public.store_themes for select to anon, authenticated using (status = 'active');
drop policy if exists "Admins can read all Sweety themes" on public.store_themes;
create policy "Admins can read all Sweety themes" on public.store_themes for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "Admins can install Sweety themes" on public.store_themes;
create policy "Admins can install Sweety themes" on public.store_themes for insert to authenticated with check (
  installed_by = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'
  )
);
drop policy if exists "Admins can update Sweety themes" on public.store_themes;
create policy "Admins can update Sweety themes" on public.store_themes for update to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
) with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "Admins can delete Sweety themes" on public.store_themes;
create policy "Admins can delete Sweety themes" on public.store_themes for delete to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

do $$ begin
  if exists (select 1 from storage.buckets where id = 'store-themes' and public = true) then
    raise exception 'The store-themes bucket already exists as public; refusing unsafe reuse.';
  end if;
end $$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-themes','store-themes',false,52428800,
  array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','video/mp4','video/webm','font/woff2','font/woff','font/ttf'])
on conflict (id) do nothing;

drop policy if exists "Public can read active Sweety theme assets" on storage.objects;
create policy "Public can read active Sweety theme assets" on storage.objects for select to anon, authenticated using (
  bucket_id = 'store-themes' and (storage.foldername(name))[1] in (
    select t.id::text from public.store_themes t where t.status = 'active'
  )
);
drop policy if exists "Admins can upload Sweety theme assets" on storage.objects;
create policy "Admins can upload Sweety theme assets" on storage.objects for insert to authenticated with check (
  bucket_id = 'store-themes'
  and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "Admins can update Sweety theme assets" on storage.objects;
create policy "Admins can update Sweety theme assets" on storage.objects for update to authenticated using (
  bucket_id = 'store-themes' and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'
  )
) with check (
  bucket_id = 'store-themes' and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'
  )
);
drop policy if exists "Admins can delete Sweety theme assets" on storage.objects;
create policy "Admins can delete Sweety theme assets" on storage.objects for delete to authenticated using (
  bucket_id = 'store-themes' and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

create or replace function public.activate_store_theme(p_theme_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin') then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.store_themes t where t.id = p_theme_id and t.status in ('installed','active')) then
    raise exception 'Theme is not installed';
  end if;
  update public.store_themes set status = 'installed', updated_at = now()
    where status = 'active' and id <> p_theme_id;
  update public.store_themes set status = 'active', updated_at = now() where id = p_theme_id;
end;
$$;
revoke all on function public.activate_store_theme(uuid) from public, anon;
grant execute on function public.activate_store_theme(uuid) to authenticated;
