# Spec Kit Analysis — 002 Content Studio

**Date:** 2026-12-22  
**Status:** Implemented in source; automated build passed; live browser smoke test pending.

## Key discovery

The live `home_sections` table contains 16 rows (11 visible, 5 hidden) across the supported block types. RLS provides:
- Admin ALL using `is_admin()`.
- Public SELECT only where `is_visible = true`.

However, before this implementation:
- `src/App.jsx` did not register `/admin/section/:id`, although the content list linked to that path.
- `SectionEdit` linked back to the nonexistent `/admin/home`.
- `public/storefront.html` did not query `home_sections` at all.
- The admin offered `lookbook`, but the live database type constraint did not support it.

These gaps meant section management was disconnected from the public storefront.

## Implemented

- Registered lazy route `/admin/section/:id` and corrected the editor's return link to `/admin/contenu`.
- Added explicit error handling for section, product and category reads in the editor.
- Removed the unsupported `lookbook` option to match the live DB constraint.
- Replaced the Studio hub with a section manager that lists, adds, edits, duplicates, deletes, hides/shows and reorders sections.
- Duplicates are created hidden to prevent accidental publication.
- Storefront now queries visible `home_sections` in `position` order and active partner ads.
- Added responsive renderers for all current supported block families: hero/banner, image slider/carousel/collage, categories/collections, product rails, partner ads, marquee, countdown, features, rich text, multicolumn, video, ad invite and promotions.
- Expired countdown sections are hidden as described by the existing editor.
- When a dynamic block replaces an existing static zone, the duplicate static zone is hidden.
- Storefront keeps its previous static layout as fallback if the dynamic section query fails.
- Text and media attributes are escaped before HTML rendering.
- Static verification checks the section query, renderer, fallback and admin route.
- Updated the iframe cache-bust value.

## Live content compatibility review

The 11 visible production sections include hero banner, marquee, countdown, categories, new arrivals, spotlight, popular products, promotions, features, rich text and multicolumn. The expired countdown is intentionally omitted at render time. Hidden partner ads, ad invite, custom banner, image slider and carousel remain hidden and are not returned by the public RLS policy.

## Requirement coverage

| Requirement | Status | Evidence |
|---|---|---|
| FR-001 section edit route | Implemented | `App.jsx` route and corrected back link; static verification. |
| FR-002 section manager | Implemented | Studio component supports add/list/edit/duplicate/delete/visibility/order. |
| FR-003 operations persist | Implemented in source | Supabase insert/update/delete paths use existing RLS; actual admin-session test pending. |
| FR-004 public section loading | Implemented | `loadCatalog()` selects visible rows ordered by position. |
| FR-005 safe supported block rendering | Implemented in source | `renderHomeSection()` covers the live types; runtime visual check pending. |
| FR-006 no duplicate static zones | Implemented in source | `drawHomeSections()` hides corresponding static sections. |
| FR-007 safe rendering | Implemented in source | `safeText` applied to dynamic content and attributes. |
| FR-008 fallback on query error | Implemented | Query errors produce an empty dynamic list and preserve static layout. |
| FR-009 no schema change | Satisfied | Existing table and policies reused; no migration added. |

## Verification evidence

- GitHub Actions build for commit `5492b1ad905f3b9657d971f891050ab44877b388` passed `npm test`, repository verification and Vite build.
- CI workflow was corrected to remove npm cache configuration that required a missing lockfile.
- GitHub Pages deployment for application code SHA `5492b1ad905f3b9657d971f891050ab44877b388` completed successfully. Later commits were documentation/task-status updates only; the deployed application code is unchanged.
- No browser screenshot, real-device touch test or authenticated admin session was available for manual validation.

## Residual risks

1. Reordering persists positions with multiple updates; a network failure may partially apply the order. The manager reloads after failure, but an atomic reorder RPC would be stronger.
2. The Studio uses `is_visible` as the publish switch. There is no draft/published versioning or rollback.
3. Some block types (promotions, partner ads) need real content to be useful; empty configuration falls back to a generic message/CTA.
4. Public storefront and admin rendering need a live smoke test to confirm no CSS collisions or content duplication at mobile widths.
5. The dynamic renderer is intentionally based on the current `home_sections.config` fields; a future block type must update the DB constraint, admin editor, storefront renderer and tests together.

## Next convergence steps

- Verify live admin edit/save/reopen and section reordering.
- Verify public visibility toggles and dynamic block rendering on desktop and mobile.
- Verify expired countdown remains hidden and hidden blocks remain absent.
- Capture a storefront screenshot and resolve any layout or duplicate-section issues.
- Add a future spec for draft/publish/version history before introducing that model.
