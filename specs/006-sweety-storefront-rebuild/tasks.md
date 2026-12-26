# Tasks: Refonte complète du storefront Sweety Business

**Branch**: `design/006-sweety-storefront-rebuild`

## Specify / Clarify
- [x] T001 Record the user's approved visual direction and storefront scope in `spec.md`.
- [x] T002 Confirm architecture, data contracts, checkout boundaries and acceptance criteria.
- [x] T003 Select relevant Open Agent Skill guidance and record it in `plan.md`.

## Analyze / Plan
- [x] T004 Audit current storefront markup, style layers, dynamic sections and interaction hooks.
- [x] T005 Record files, regression risks and verification strategy in `plan.md`.

## Implement
- [x] T006 Consolidate design tokens and responsive foundation in `public/storefront.html`.
- [x] T007 Redesign header, hero, category/search controls and catalogue hierarchy.
- [x] T008 Redesign product cards and responsive catalogue grid.
- [x] T009 Redesign product detail, gallery, size/color selectors and add-to-cart presentation.
- [x] T010 Redesign cart drawer, account dialog, lightbox, footer and mobile navigation.
- [x] T011 Verify dynamic admin-managed sections still inherit the design and render correctly.
- [x] T012 Preserve all Supabase, search, favorites, cart and order hooks without changing backend contracts.
- [x] T013 Update `StorefrontFrame.jsx` cache-busting token.
- [x] T014 Extend `verify-storefront.mjs` with regression assertions.

## Verify / Handoff
- [x] T015 Run `npm test`.
- [x] T016 Run `npm run verify`.
- [x] T017 Run `npm run build`.
- [ ] T018 Inspect rendered responsive preview and interaction flows; record limitations honestly.
- [ ] T019 Open PR with summary, test results and preview details. Do not merge/deploy without owner approval.

## Dependencies
- T001–T005 before implementation.
- T006 before T007–T011.
- T012 must be checked throughout, not deferred until the end.
- T015–T018 before T019.
