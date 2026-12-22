# Tasks: Studio de contenu connecté au storefront

- [x] T001 [US1] Register `/admin/section/:id` and fix the return link — `src/App.jsx`, `src/pages/admin/Content.jsx` — route test.
- [x] T002 [US2] Replace Studio hub with section manager — `src/pages/admin/ContentStudio.jsx` — list and add block.
- [x] T003 [US2] Add duplicate, visibility and drag/drop reorder — `src/pages/admin/ContentStudio.jsx` — verify persisted positions and unique IDs.
- [x] T004 [US3] Fetch visible home sections in storefront boot — `public/storefront.html` — query contract/static test.
- [ ] T005 [US3] Render safe blocks for current live types — `public/storefront.html` — test every existing visible type.
- [x] T006 [US3] Hide static duplicate zones when dynamic replacements exist — `public/storefront.html` — no duplicate section smoke test.
- [x] T007 [P] Add static verification for route, section query, safe renderer and fallback — `scripts/verify-storefront.mjs` — npm run verify.
- [ ] T008 Run build and deploy workflow; update iframe cache version — `src/components/StorefrontFrame.jsx` — Actions success and manual smoke test.

## Convergence Phase 1 — Remaining evidence and release work
- [ ] T009 Verify all current production block configs in an authenticated admin session and capture a desktop screenshot — live app — visual evidence.
- [ ] T010 Verify mobile storefront at 360px, 390px and 430px and confirm no horizontal overflow — live app — screenshots.
- [ ] T011 Test add/edit/save/reopen/duplicate/delete/visibility/reorder operations with admin RLS — live app — operation-by-operation evidence.
- [ ] T012 Test hidden section exclusion and public storefront fallback when the sections query fails — browser/devtools — network/error evidence.
- [ ] T013 Verify no duplicate categories, product rails, gallery or partner ads when dynamic blocks are active — browser — desktop/mobile screenshots.
- [ ] T014 Decide whether section ordering needs an atomic database RPC after testing partial network failure — follow-up spec if required — decision and regression test.
- [ ] T015 Specify draft/publish/version history separately before implementing unpublished previews or rollback — future feature spec — approved data contract.
- [ ] T016 Complete promotion and partner-ad block data contracts if those blocks need richer content — product clarification — acceptance examples.
