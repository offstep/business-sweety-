# Tasks: Studio de contenu connecté au storefront

- [x] T001 [US1] Register `/admin/section/:id` and fix the return link — `src/App.jsx`, `src/pages/admin/Content.jsx` — route test.
- [x] T002 [US2] Replace Studio hub with section manager — `src/pages/admin/ContentStudio.jsx` — list and add block.
- [x] T003 [US2] Add duplicate, visibility and drag/drop reorder — `src/pages/admin/ContentStudio.jsx` — verify persisted positions and unique IDs.
- [x] T004 [US3] Fetch visible home sections in storefront boot — `public/storefront.html` — query contract/static test.
- [ ] T005 [US3] Render safe blocks for current live types — `public/storefront.html` — test every existing visible type.
- [x] T006 [US3] Hide static duplicate zones when dynamic replacements exist — `public/storefront.html` — no duplicate section smoke test.
- [x] T007 [P] Add static verification for route, section query, safe renderer and fallback — `scripts/verify-storefront.mjs` — npm run verify.
- [ ] T008 Run build and deploy workflow; update iframe cache version — `src/components/StorefrontFrame.jsx` — Actions success and manual smoke test.
