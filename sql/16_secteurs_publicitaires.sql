-- Sweety : catégorisation des annonceurs publicitaires, sans modifier les règles RLS.
alter table public.ads add column if not exists sector text not null default 'Tous secteurs';
