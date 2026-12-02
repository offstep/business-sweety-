-- SWEETY homepage: add Shopify-inspired editorial section types.
alter table public.home_sections
  drop constraint if exists home_sections_type_check;

alter table public.home_sections
  add constraint home_sections_type_check
  check (type = any (array[
    'hero_banner','image_slider','carousel','categories','popular',
    'new_arrivals','promotions','recommendations','partner_ads',
    'text_image','custom_banner','marquee','countdown','features',
    'collage','spotlight','ad_invite','rich_text','multicolumn',
    'testimonials','video','collection_list','image_with_text',
    'featured_collection'
  ]::text[]));

insert into public.home_sections (type, title, config, position, is_visible)
select
  'rich_text',
  'Une paire. Ton style. SWEETY.',
  jsonb_build_object(
    'eyebrow','LE STYLE À TA FAÇON',
    'title','Une paire. Ton style. SWEETY.',
    'text','Des modèles sélectionnés pour accompagner ton quotidien, tes envies et toutes tes façons de bouger.',
    'button_label','Explorer le catalogue',
    'link_url','/catalogue'
  ),
  (select coalesce(max(position), 0) + 1 from public.home_sections),
  true
where not exists (
  select 1 from public.home_sections
  where type = 'rich_text' and title = 'Une paire. Ton style. SWEETY.'
);

insert into public.home_sections (type, title, config, position, is_visible)
select
  'multicolumn',
  'L’expérience SWEETY',
  jsonb_build_object(
    'text', E'Une sélection soignée|Des modèles pour varier les styles et les envies.\nDes conseils personnalisés|Trouve la paire qui correspond à ton quotidien.\nUne commande simple|Choisis ton modèle et échange directement avec SWEETY.\nÀ ton rythme|Découvre les nouveautés et les offres quand tu le souhaites.'
  ),
  (select coalesce(max(position), 0) + 1 from public.home_sections),
  true
where not exists (
  select 1 from public.home_sections
  where type = 'multicolumn' and title = 'L’expérience SWEETY'
);

-- Partner advertising is intentionally deferred until after the initial launch.
update public.home_sections
set is_visible = false
where type in ('partner_ads', 'ad_invite');
