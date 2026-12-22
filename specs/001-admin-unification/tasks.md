# Tasks: Administration unifiée et fiable de Sweety Business

**Prerequisites**: owner-approved scope; see [spec.md](./spec.md) and [plan.md](./plan.md).

## Phase 0 — Spec Kit setup
- [x] T001 [P] Add project-specific Spec Kit skills, templates and engineering constitution — `.agents/skills/**`, `.specify/**` — verify tree and contents via GitHub.
- [x] T002 Create approved feature spec, plan and traceable task list — `specs/001-admin-unification/**` — review artifact content.

## Phase 1 — Media library P1
- [x] T003 Add pure metadata normalization and media-reference detection helpers with Node tests — `src/lib/media-metadata.js`, `tests/media-metadata.test.mjs` — passed in GitHub Actions build.
- [ ] T004 Load existing `storefront_visuals.config.media_metadata` and hydrate editor fields — `src/pages/admin/MediaLibrary.jsx` — manual open/save/reopen acceptance test.
- [ ] T005 Add swipe/pointer navigation and keyboard navigation; preserve unsaved edits — `src/pages/admin/MediaLibrary.jsx`, `src/styles/admin.css` — physical-device and keyboard test.
- [ ] T006 Block media deletion when references are found or reference checks fail — `src/pages/admin/MediaLibrary.jsx` — actual admin-session fail-closed test.
- [ ] T007 Verify accurate media operation status and partial upload reporting — `src/pages/admin/MediaLibrary.jsx` — simulated partial upload / failure check.
- [ ] T035 Verify shared metadata fallback in public banners and gallery — `public/storefront.html` — live storefront smoke test.

## Phase 2 — Project documentation and baseline tests
- [x] T008 Replace obsolete README with actual setup, env, architecture, admin routes and deployment docs — `README.md` — reviewed.
- [x] T009 Run tests and verification in CI on `main` and pull requests — `package.json`, `.github/workflows/ci.yml` — workflow updated; latest run pending.
- [ ] T010 Verify full build and record evidence for latest SHA — repository scripts — latest GitHub Actions run must pass.

## Phase 3 — Content studio P1
- [ ] T011 Inventory current content tables and storefront consumers — `src/pages/admin/Content.jsx`, `src/pages/admin/Showcase.jsx`, `public/storefront.html`, live schema — written inventory.
- [ ] T012 Define block registry, draft/published contract, preview and rollback acceptance tests — `specs/002-content-studio/**` — analyze gate.
- [ ] T013 Implement page builder only after data model/RLS contract is approved — new/updated admin components — acceptance + RLS tests.

## Phase 4 — Commerce P1
- [ ] T014 Map order lifecycle, inventory, payment and delivery schema/Edge Functions — `supabase/**`, admin pages — schema inventory.
- [ ] T015 Specify idempotent server-side transitions and audit trail — `specs/003-commerce-operations/**` — analyze gate.
- [ ] T016 Implement only after payment/refund/delivery rules are clarified — Edge Functions, migrations, admin UI — integration tests.

## Phase 5 — Ads and financial reporting P2
- [ ] T017 Define campaign, spend, conversion and margin metrics — `specs/004-marketing-finance/**` — metric dictionary.
- [ ] T018 Implement scheduled campaigns and finance reporting after data-source validation — ads, analytics, migrations — test and reconciliation evidence.

## Phase 6 — Security and release convergence
- [ ] T019 Complete inventory of all live RLS policies and grants — Supabase project — policy-by-policy evidence for all 30 tables.
- [ ] T020 Complete remaining security hardening, including Supabase-owned default ACLs and function-grant review — `supabase/migrations/**` — privilege tests, advisor review and rollback.
- [x] T023 [US2] Add admin-only Storage SELECT and DELETE policies for the `media` bucket — `supabase/migrations/20261222095040_add_admin_media_read_delete_policies.sql` — verified both live policies.
- [x] T024 Version all currently deployed Edge Function source and config — `supabase/functions/**`, `supabase/config.toml` — `orders-create` compared byte-for-byte; remaining sources retrieved.
- [ ] T025 Reconcile 16 historical migrations missing from GitHub — `supabase/migrations/**` — compare with remote history; no reset or baseline without approval.
- [ ] T026 Enable leaked-password protection in Supabase Auth — project Auth settings — confirm setting and retest sign-up/password update.
- [ ] T027 Add abuse controls / idempotency for guest checkout and public ad-event tracking — Edge Functions / SQL — load/rate-limit tests.
- [ ] T028 Add order-status transition matrix and auditable status history — orders RPC / schema / admin UI — regression and concurrency tests.
- [x] T029 Pin SECURITY DEFINER search paths to trusted schemas — `supabase/migrations/20261222095220_pin_security_definer_function_search_paths.sql` — verified all four functions use `pg_catalog, public`.
- [x] T030 Revoke excess DDL-level grants on existing public tables and postgres-owned defaults — `supabase/migrations/20261222095245_revoke_excess_public_table_privileges.sql` — aggregate checks show zero affected public tables.
- [ ] T031 Resolve excess default privileges owned by `supabase_admin` — owner-level grant review — current role lacks authority.
- [ ] T021 Run full Spec Kit analyze/converge and release checklist — `specs/001-admin-unification/**` — final evidence report.
- [ ] T022 Production release and live smoke tests — owner approval required — successful workflow + manual checks.

## Dependencies and approval gates

- T003 → T004/T006; T004/T005/T006 → T007; T008/T009 → T010.
- T011 → T012 → T013.
- T014 → T015 → T016; payment/refund rules are clarification gates.
- T017 → T018.
- T019 → T020. No payment, refund, campaign spend, database reset or production deployment is implied by these open tasks.
- Media integrity and security hardening precede broader page-builder and commerce rewrites.
