create table if not exists public.support_reports (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  image_paths text[] not null default '{}',
  status text not null default 'open' check (status in ('open','reviewing','resolved')),
  created_at timestamptz not null default now()
);
alter table public.support_reports enable row level security;
drop policy if exists "Admins manage support reports" on public.support_reports;
create policy "Admins manage support reports" on public.support_reports
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('support-reports','support-reports',false,12582912,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = 12582912, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload support report images" on storage.objects;
create policy "Admins upload support report images" on storage.objects
for insert to authenticated
with check (bucket_id = 'support-reports' and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "Admins read support report images" on storage.objects;
create policy "Admins read support report images" on storage.objects
for select to authenticated
using (bucket_id = 'support-reports' and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "Admins delete support report images" on storage.objects;
create policy "Admins delete support report images" on storage.objects
for delete to authenticated
using (bucket_id = 'support-reports' and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
