# Implementation Plan: Studio de contenu connecté au storefront

**Branch**: `002-content-studio`  
**Spec**: [spec.md](./spec.md)

## Summary

Connect the existing `home_sections` model to the public storefront and fix the missing admin editor route. Keep the live table and RLS contract unchanged.

## Research and decisions

| Finding | Evidence | Decision |
|---|---|---|
| Section editor route is missing | `App.jsx` defines no `section/:id` route although `Content.jsx` links to it. | Add lazy route to `SectionEdit`. |
| Back link is wrong | `SectionEdit` links to `/admin/home`; the list is at `/admin/contenu`. | Correct link. |
| Storefront ignores home sections | `public/storefront.html` never queries `home_sections`. | Add public SELECT in the existing `loadCatalog` batch. |
| Public policy exists | `pg_policies`: public SELECT where `is_visible`; admin ALL where `is_admin()`. | No new RLS migration. |
| Type mismatch | Live constraint supports 24 types, but editor offers `lookbook` as a 25th type. | Remove unsupported option until separately migrated. |
| Static sections overlap | Existing storefront has gallery, featured products, collections and partner ads. | Hide only matching static regions when their dynamic replacement is active. |

## Technical context

- React 18, Vite, HashRouter.
- Storefront is `public/storefront.html` inside `StorefrontFrame`.
- Supabase table `home_sections` is public-readable only when `is_visible=true`.
- The public catalogue already loads products, categories, images, variants and `storefront_visuals`.

## Architecture

1. Add a lazy `SectionEdit` route at `/admin/section/:id`.
2. Correct `SectionEdit` back link to `/admin/contenu`.
3. Replace the Studio hub with a section manager using the existing `home_sections` table. Add block, duplicate, visibility and accessible arrow-based reorder.
4. Extend `loadCatalog()` with `home_sections` SELECT. If the query fails, preserve the existing static page.
5. Render safe dynamic blocks in a dedicated `#dynamicHomeSections` region. Reuse existing products/categories/ads data and existing `config` keys.
6. When dynamic types replace existing static zones, hide those zones to prevent duplicate product/category/gallery/partner content.
7. Bump StorefrontFrame cache version after every public HTML change.

## Files affected

- `src/App.jsx`
- `src/pages/admin/Content.jsx`
- `src/pages/admin/ContentStudio.jsx`
- `public/storefront.html`
- `src/components/StorefrontFrame.jsx`
- `scripts/verify-storefront.mjs`
- `specs/002-content-studio/**`

## Verification

- `npm test`, `npm run verify`, `npm run build`.
- Static verification asserts the route, section query and dynamic renderer exist.
- Manual tests: edit existing section, reorder, duplicate, hide/show, public rendering and no duplicate static sections.
- No schema migration or production data mutation in this tranche.

## Rollback

Revert the application commits. Existing `home_sections` rows are not rewritten by the storefront. Visibility and order changes are only made by explicit admin actions.
