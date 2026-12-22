# Tasks: Panier et checkout invités avec zones tarifées

## Phase 0 — Approved requirements and UX

- [x] T001 [P] Inspect legacy checkout, current storefront, order Edge Function and database order RPC — evidence: archive + live source reviewed.
- [x] T002 [P] Load Spec Kit specify/clarify/plan/tasks/implement guidance and UI/UX Pro Max guidance — evidence: project-local Spec Kit skills + UI/UX reference.
- [x] T003 Record approved checkout decisions and unresolved zone schedule — `specs/003-guest-checkout-delivery-zones/spec.md`.
- [x] T004 Record implementation plan, security and verification strategy — `specs/003-guest-checkout-delivery-zones/plan.md`.

## US1 — Guest checkout and contact form

- [x] T005 [US1] Add regression checks for guest checkout, email removal and auth independence — `scripts/verify-storefront.mjs` / tests.
- [x] T006 [US1] Remove email field and email validation from checkout; keep name and phone — `public/storefront.html`.
- [x] T007 [US1] Remove any login/register gate from cart and checkout while retaining optional saved-address UI for signed-in users — `public/storefront.html`.
- [x] T008 [US1] Verify guest payload and order creation contract; do not require email or user id — storefront + `orders-create` / RPC.

## US2 — Delivery zones and fee

- [ ] T009 [US2] Define zone coverage and FCFA fees with owner — owner approval required; no production write before confirmation.
- [x] T010 [US2] Verify delivery selector filters active delivery zones and shows fee — `public/storefront.html`.
- [ ] T011 [US2] Verify displayed estimate and server-computed fee match; add regression coverage — storefront tests + SQL contract.
- [ ] T012 [US2] Update production `delivery_zones` only after explicit owner approval and migration/data-change review.

## US3 — Pickup MTN and confirmation

- [x] T013 [US3] Add MTN Mobile Money as a pickup payment option alongside cash — `public/storefront.html`.
- [x] T014 [US3] Map pickup + MTN to `create_mtn_manual` while retaining pickup zone id — storefront + Edge Function.
- [x] T015 [US3] Verify pickup MTN uses pending verification and existing proof-token flow; never mark paid on creation — Edge Function + proof endpoint.
- [x] T016 [US3] Ensure pickup details, payment recipient, instructions and proof upload are clear in confirmation — `public/storefront.html`.

## US4 — Quality and release

- [x] T017 [P] Mobile-first UI/UX pass: labels, inline errors, focus, target sizes, loading, no overflow — storefront CSS/HTML.
- [x] T018 [P] Add automated assertions for the updated checkout contract — `scripts/verify-storefront.mjs`.
- [x] T019 Run `npm test`, `npm run verify`, `npm run build`; record results.
- [ ] T020 Manual guest delivery/pickup cash/pickup MTN and signed-in address tests on mobile and desktop.
- [x] T021 Bump StorefrontFrame iframe cache version after public storefront edits.
- [ ] T022 Review diff, update spec checklists, and report any unresolved production/security blockers.

## Approval gates

- No new delivery zone names, geographic coverage, or tariffs are to be invented or written to production without owner confirmation.
- No production payment/order data is to be altered for test purposes.
- No deploy or merge unless explicitly authorized.
