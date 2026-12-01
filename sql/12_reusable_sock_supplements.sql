-- Reusable sock add-on templates
-- Global templates are copied to each existing and newly created product as regular
-- supplements, so the existing create_order validation and order snapshot format remain intact.

create table public.supplement_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price integer not null default 0 check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.supplement_template_option_types (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.supplement_templates(id) on delete cascade,
  name text not null,
  values text[] not null default '{}',
  position integer not null default 0
);
alter table public.supplements add column template_id uuid references public.supplement_templates(id) on delete set null;
create unique index supplements_product_template_unique on public.supplements(product_id, template_id) where template_id is not null;
create unique index supplement_option_types_supplement_name_unique on public.supplement_option_types(supplement_id,name);

alter table public.supplement_templates enable row level security;
alter table public.supplement_template_option_types enable row level security;
create policy "public read active supplement templates" on public.supplement_templates for select to anon, authenticated using (is_active);
create policy "admin manage supplement templates" on public.supplement_templates for all to authenticated using (is_admin()) with check (is_admin());
create policy "public read active supplement template options" on public.supplement_template_option_types for select to anon, authenticated using (exists(select 1 from public.supplement_templates t where t.id=template_id and t.is_active));
create policy "admin manage supplement template options" on public.supplement_template_option_types for all to authenticated using (is_admin()) with check (is_admin());
grant select on public.supplement_templates, public.supplement_template_option_types to anon, authenticated;
grant insert, update, delete on public.supplement_templates, public.supplement_template_option_types to authenticated;

-- Triggers synchronize the shared template into each product's existing supplement rows.
-- New products automatically receive all active templates.
