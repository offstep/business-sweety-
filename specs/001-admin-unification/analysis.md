# Spec Kit Analysis — 001 Administration unifiée

**Date:** 2026-12-22  
**Baseline:** `ebc0a56867c218adc82509129523d59d8a0f47d8`  
**Latest reviewed changes:** Spec Kit setup, media editor, storefront metadata, live Supabase hardening.

## Consistency result

The spec, plan and tasks describe incremental delivery. The first implementation slice now covers the Spec Kit workflow, media metadata editing, storefront fallback rendering, safer media deletion, Edge Function source synchronization and selected live Supabase hardening. The page builder, commerce lifecycle, campaign finance and full production convergence remain open.

## Requirement coverage

| Requirement | Status | Evidence / remaining work |
|---|---|---|
| FR-001 persistent metadata | Partial | Existing metadata is loaded into the editor and merged on save. Browser open/save/reopen test remains. |
| FR-002 swipe / keyboard navigation | Partial | Pointer swipe, buttons and arrow keys are implemented; physical-device acceptance test remains. |
| FR-003 visible mutation errors | Partial | Editor and deletion operations catch Supabase errors. Partial upload/error paths need manual failure testing. |
| FR-004 safe media deletion | Partial | Known product, option, supplement, category, theme, ad, popup, notification, settings, home-section and storefront references are checked; errors fail closed. This is not a formal exhaustive dependency graph. |
| FR-005 shared media references | Partial | Media metadata is now consumed as fallback for banner and gallery titles/descriptions. A canonical asset registry and propagation to every content block are still missing. |
| FR-006 draft/published content | Missing | No versioned publish contract, preview isolation or rollback implementation. |
| FR-007 audited order/stock/payment transitions | Missing | Requires a dedicated commerce spec, a complete schema/function inventory and clarification of payment/refund/delivery rules. |
| FR-008 reliable campaign and profit metrics | Missing | Requires metric definitions and authoritative spend, cost, fee and conversion sources. |
| FR-009 RLS and least privilege | Partial | All 30 public tables have RLS enabled; media Storage policies are fixed; excess DDL grants on existing public tables are revoked; SECURITY DEFINER search paths are pinned. Supabase-owned default ACLs, password protection, function-grant review and complete policy convergence remain. |
| FR-010 docs and automated checks | Partial | README and CI were updated; Node tests and storefront syntax checks run before build. Latest CI run is pending; browser/integration tests remain. |

## Verified implementation

- Project-specific Spec Kit skills exist under `.agents/skills/speckit-*/SKILL.md`.
- Constitution and templates exist under `.specify/`.
- Feature spec, plan, tasks, checklist, analysis and live security audit exist under `specs/001-admin-unification/`.
- Metadata helpers and Node tests exist under `src/lib/media-metadata.js` and `tests/media-metadata.test.mjs`.
- Admin media editor loads existing metadata, supports swipe/pointer and keyboard navigation, and blocks deletion when references are detected or checks fail.
- Public banner/gallery renderers consume metadata as fallback and escape the media title/description before HTML insertion.
- The iframe cache-bust value was updated after storefront changes.
- Storage SELECT and DELETE policies for the `media` bucket were applied and verified in production.
- Search paths for `admin_set_order_status`, `create_order` and `record_ad_event` are pinned to `pg_catalog, public`.
- Excess `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN` privileges were revoked from `anon` and `authenticated` on existing public tables; defaults for `postgres` were updated. Aggregate checks returned zero affected tables for the sampled privileges.
- Deployed Edge Function source for `mtn-payment-proof`, `sebpay-checkout` and `sebpay-webhook` is now versioned. `orders-create` matched the repository source byte-for-byte.
- The build pipeline now runs `npm test`, `npm run verify` and Vite build. Earlier GitHub Actions builds passed; the latest commit still requires a fresh successful run.

## Findings and residual risks

### High — Supabase migration source-of-truth drift
Live Supabase has 27 migration-history entries while the repository contains 11 SQL migration files. Sixteen historical migration files are missing. Do not reset or rebuild a database from this repository until the missing history is reconciled.

### High — Supabase-owned default privileges
The current role could not change default privileges owned by `supabase_admin`; Postgres returned permission denied. Those defaults still include excess DDL-level grants for API roles on future tables created under that owner. This requires owner-level remediation.

### High — incomplete media dependency inventory
The deletion guard checks the known application tables and fails closed on query errors. It cannot guarantee that no uninspected table, external page, cached content or manually embedded URL references the asset.

### High — production authorization not fully certified
All public tables have RLS enabled, but policy-by-policy testing for all 30 tables, storage API testing with an actual admin session and Edge Function abuse testing remain open.

### Medium — concurrent JSON config updates
Media metadata remains in `storefront_visuals.config`. Concurrent admin writes can overwrite one another because read/merge/upsert is not atomic. A dedicated table or guarded RPC may be warranted after migration history is reconciled.

### Medium — public checkout and ad-event abuse
`orders-create` intentionally supports guest checkout with `verify_jwt=false`; CORS origin validation is not authentication. The database validates products and prices, but rate limiting, anti-bot controls and idempotency need dedicated testing. `record_ad_event` also accepts public impression/click events without rate limiting.

### Medium — order status transitions
`admin_set_order_status` checks the admin role and a status allowlist, but does not enforce a full transition matrix or write a status history. Cancellation changes stock; this path needs concurrency and audit tests.

### Medium — no browser-level test suite
Current automated tests cover pure metadata/reference helpers and static storefront checks. They do not simulate touch gestures, React UI, Supabase Storage, OAuth, checkout or payment review.

### Medium — campaign and profit data
Current reports must not imply ROI or net profit without authoritative campaign spend, cost-of-goods, payment fees, delivery cost and refund data.

## Clarification gates

Do not invent rules for:
- when a payment proof becomes paid and who can approve it;
- refund eligibility and authority;
- shipping zones, fees, carriers and delivery statuses;
- purchase cost, payment fees, operating expenses and net-profit formula;
- ad billing, campaign budgets and attribution.

## Recommended next convergence phase

1. Manually test media editor open/save/reopen, swipe, keyboard navigation, referenced deletion and fail-closed errors with an admin session.
2. Reconcile the 16 missing migrations before any reset or baseline operation.
3. Resolve Supabase-admin-owned default ACLs and finish the table-by-table policy audit.
4. Add browser/integration tests for authentication, media storage, checkout, payment review and order transitions.
5. Define and implement the visual page builder with draft/publish/rollback.
6. Specify commerce operations and marketing/finance separately after the clarification gates are answered.
