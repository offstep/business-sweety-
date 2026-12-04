create table if not exists public.storefront_visuals (
  id text primary key check (id = 'home'),
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.storefront_visuals enable row level security;
grant select on public.storefront_visuals to anon, authenticated;
grant insert, update, delete on public.storefront_visuals to authenticated;

create policy "Public can read storefront visuals"
  on public.storefront_visuals for select to anon, authenticated using (true);

create policy "Admins can insert storefront visuals"
  on public.storefront_visuals for insert to authenticated
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

create policy "Admins can update storefront visuals"
  on public.storefront_visuals for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

create policy "Admins can delete storefront visuals"
  on public.storefront_visuals for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

insert into public.storefront_visuals (id, config) values ('home', '{}'::jsonb)
on conflict (id) do nothing;
