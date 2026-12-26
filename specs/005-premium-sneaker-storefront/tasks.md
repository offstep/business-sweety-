# Tasks: Refonte premium du storefront Sweety Business

**Branch**: `design/005-premium-sneaker-storefront`

## Phase 1 — Baseline and design system

- [ ] T001 Record baseline behavior and key storefront selectors in `specs/005-premium-sneaker-storefront/baseline.md`.
- [ ] T002 Define and apply design tokens for espresso/black/cream/beige, typography, spacing, borders, radii and shadows in `public/storefront.html`.
- [ ] T003 Restyle the public header, navigation and hero while preserving existing anchors and action hooks in `public/storefront.html`.

## Phase 2 — Catalogue as the primary visual feature

- [ ] T004 Recompose category/filter chips and search for the premium visual direction in `public/storefront.html`.
- [ ] T005 Convert the main catalogue presentation into a responsive photographic product grid inspired by the reference's "Add inspo" panel in `public/storefront.html`.
- [ ] T006 Restyle product cards with real product image, name, price and stock/variant cues without changing data contracts in `public/storefront.html`.
- [ ] T007 Verify sneakers and all other active product categories render from Supabase data in `public/storefront.html`.

## Phase 3 — Product and commerce surfaces

- [ ] T008 Restyle product detail, image gallery, color/size selectors and add-to-cart action in `public/storefront.html`.
- [ ] T009 Restyle favourites, cart, dialogs and checkout presentation without changing checkout payloads or payment semantics in `public/storefront.html`.
- [ ] T010 Restyle footer and mobile navigation in `public/storefront.html`.
- [ ] T011 Preserve dynamic homepage sections, banners, gallery, partner placements and admin-managed content in `public/storefront.html`.

## Phase 4 — Verification and handoff

- [ ] T012 Update iframe cache-busting token in `src/components/StorefrontFrame.jsx`.
- [ ] T013 Extend `scripts/verify-storefront.mjs` with robust checks for catalogue structure and retained commerce hooks.
- [ ] T014 Run `npm test`, `npm run verify` and `npm run build`; record results in `specs/005-premium-sneaker-storefront/verification.md`.
- [ ] T015 Perform responsive, keyboard, reduced-motion and commerce regression QA; record findings in `specs/005-premium-sneaker-storefront/verification.md`.
- [ ] T016 Prepare a review summary and preview instructions; do not merge or deploy without explicit owner approval.

## Dependencies

- T001 before T002–T011.
- T002 before T003–T010.
- T004 before T005–T007.
- T005–T011 before T012–T015.
- T014 and T015 before T016.

## Approval gates

- Visual review by project owner before merge.
- Explicit owner approval before production deployment.
- No schema, payment or live delivery-zone changes in this feature.
