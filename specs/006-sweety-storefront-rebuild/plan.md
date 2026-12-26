# Implementation Plan: Refonte complète du storefront Sweety Business

**Branch**: `design/006-sweety-storefront-rebuild`  
**Spec**: [spec.md](./spec.md)

## Technical context

- Public UI: `public/storefront.html`, a standalone HTML/CSS/JS storefront.
- React shell: `src/components/StorefrontFrame.jsx`.
- Public Supabase config: `public/storefront-config.js` (publishable key only).
- Dynamic content: Supabase `home_sections`, media metadata and existing admin-managed content.
- Verification: `npm test`, `npm run verify`, `npm run build`.

## Governance

- Constitution reviewed: `.specify/memory/constitution.md` v1.0.0.
- Spec-Kit workflow skills reviewed: `speckit-constitution`, `speckit-specify`, `speckit-clarify`, `speckit-plan`, `speckit-tasks`, `speckit-analyze`, `speckit-implement`.
- The approved prior espresso / near-black / warm-cream direction is retained; this feature does not change production or commerce rules.

## Selected Open Agent Skill library guidance

Loaded from `offstep/open-assistant-skills`:
- `ui-ux-design-engineering`: audit existing patterns, establish tokens and hierarchy, design all component states, responsive behavior, accessibility and real-content QA.
- `responsive-storefront`: mobile-first grids, thumb-friendly navigation, 44px touch targets and no horizontal overflow.
- `product-page-design`: clear image gallery, size/color variants, product information and primary add-to-cart action.
- `cart-logic`: preserve cart state and existing add/remove/quantity semantics; do not replace business rules.

## Implementation strategy

1. Audit the existing HTML/CSS/JS hooks and mark the functional contract before editing.
2. Consolidate visual styling into a single final design layer with explicit tokens; remove contradictory overrides only where safe.
3. Rework the page shell, header, hero, catalogue section hierarchy and product grid.
4. Refine product cards, detail dialog/gallery, variants, cart drawer, account dialog, lightbox and dynamic content blocks.
5. Preserve all existing IDs, `data-a` actions, Supabase query logic, content rendering and order semantics.
6. Improve responsive layout, focus/keyboard states, accessible labels, contrast and reduced-motion behavior.
7. Update iframe cache-busting and strengthen storefront regression assertions.
8. Run repository tests, verify script and Vite production build. Record anything that cannot be manually exercised.

## Files expected to change

- `public/storefront.html`
- `src/components/StorefrontFrame.jsx`
- `scripts/verify-storefront.mjs`
- `specs/006-sweety-storefront-rebuild/{spec,plan,tasks,verification}.md`

No Supabase migration or production data write.

## Verification

Automated:
- `npm test`
- `npm run verify`
- `npm run build`

Manual / rendered preview:
- 360px phone, 390px phone, tablet and desktop.
- Catalogue with sneaker and non-sneaker products; long names; missing images; varied prices.
- Search, category filters, favorites, product detail, gallery, size/color availability and cart quantity controls.
- Admin-managed banners and each supported dynamic section.
- Account dialog, lightbox, keyboard navigation, focus visibility, reduced motion.
- Empty/error states and no horizontal overflow.

## Release boundary

Open a pull request from this branch. Do not merge, publish or modify production configuration until the owner reviews the actual preview and explicitly approves.
