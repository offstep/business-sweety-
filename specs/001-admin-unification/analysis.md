# Spec Kit Analysis — 001 Administration unifiée

**Date:** 2026-12-22  
**Baseline:** `ebc0a56867c218adc82509129523d59d8a0f47d8`  
**Implementation reviewed through:** `c970be37aaa5f237706786c7f36311847ab6b043`

## Consistency result

The feature scope, plan and tasks are aligned on an incremental delivery strategy. The first delivered slice is the media-library foundation; the content builder, commerce operations, marketing/finance and live RLS review remain separate phases. No unsupported business rule or production SQL change was introduced.

## Requirement coverage

| Requirement | Status | Evidence / remaining work |
|---|---|---|
| FR-001 persistent metadata | Partial | `MediaLibrary.jsx` loads existing metadata on open and saves merged config; UI reopen test still required. |
| FR-002 swipe / keyboard navigation | Partial | Pointer swipe and arrow-key handlers added; physical-device acceptance test still required. |
| FR-003 visible mutation errors | Partial | Editor and delete operations catch Supabase errors; upload partial-success path exists; test failure states manually. |
| FR-004 safe media deletion | Partial | Storage deletion checks storefront config, products, product images, ads, categories, sections, notifications, popups, settings, supplements, themes and option data; any query error blocks deletion. It is not yet a formally exhaustive schema-wide dependency graph. |
| FR-005 shared media references | Partial | Existing Storage paths/public URLs remain reusable; no canonical asset registry or full metadata propagation to every placement yet. |
| FR-006 draft/published content | Missing | No versioned publish contract or rollback implementation. |
| FR-007 audited order/stock/payment transitions | Missing | Requires a dedicated commerce spec, schema/RLS inventory and clarification of payment/refund/delivery rules. |
| FR-008 reliable campaign and profit metrics | Missing | Requires metric definitions and authoritative spend, cost, fee and conversion sources. |
| FR-009 RLS and least privilege | Partial | Live inspection confirms RLS on all 30 public tables and admin-only Storage list/delete policies now exist for `media`; however excess table grants, function warnings, 83 policy overlaps, auth password protection and full policy coverage remain. See [security-audit.md](./security-audit.md). |
| FR-010 docs and automated checks | Partial | README corrected; Node tests added and run by build; browser/integration tests and operational docs remain. |

## Verified evidence

- Added project-local Spec Kit skills under `.agents/skills/speckit-*/SKILL.md`.
- Added engineering constitution and templates under `.specify/`.
- Added feature spec, plan, tasks and this analysis under `specs/001-admin-unification/`.
- Added pure metadata/reference helper and Node tests.\n- Added admin-only Storage SELECT/DELETE policies for the `media` bucket; verified both live policies.\n- Retrieved deployed Edge Function source and versioned `mtn-payment-proof`, `sebpay-checkout`, `sebpay-webhook` plus Supabase CLI config. `orders-create` was byte-for-byte identical to the repository source.
- `npm run build` completed successfully in GitHub Actions at commit `c970be37aaa5f237706786c7f36311847ab6b043`. The build command now executes `npm test`, repository verification and Vite compilation.
- GitHub Pages deploy stage was queued at the time this analysis was recorded; build success alone is not proof of publication or runtime behavior.

## Findings and risks

### High — Supabase source-of-truth drift\nLive Supabase has 25 migration-history entries while the repository contains 9 SQL migration files. Sixteen historical migrations are missing from source control. Do not reset or rebuild a database from this repository until the missing history is reconciled.\n\n### High — excess database privileges\nLive ACL checks show `anon` and `authenticated` retain `TRUNCATE`, `REFERENCES` and `TRIGGER` privileges on application tables. RLS does not apply to TRUNCATE. These grants are not directly exposed as ordinary PostgREST operations, but they violate least privilege and should be removed after a full grant inventory.\n\n### High — media Storage policy gap fixed\nThe `media` bucket was public but had no admin SELECT policy for listing and no DELETE policy. The admin-only policies were added and verified in production; actual Storage API list/delete still needs an admin-session smoke test.\n\n### High — incomplete reference inventory
The delete guard checks known admin/public content tables and fails closed on query errors. It cannot guarantee that no uninspected table, external page, cached content or manually embedded URL references the asset. Do not describe this as a globally complete asset dependency graph.

### High — production authorization not fully verified
The repository includes RLS policies for selected features and security-hardening migrations, but not a complete snapshot of every live policy, grant, storage policy and Edge Function. No claim of full security certification is warranted.

### Medium — concurrent JSON config updates
Media metadata remains stored inside `storefront_visuals.config`. Concurrent admin updates can overwrite one another because the read/merge/upsert sequence is not an atomic database operation. A dedicated table or guarded RPC may be warranted after a live schema review.

### Medium — deployed Edge Function source drift\nThe live `mtn-payment-proof`, `sebpay-checkout` and `sebpay-webhook` functions were deployed but absent from GitHub. Their source and `supabase/config.toml` are now versioned. Only `orders-create` matched byte-for-byte before sync.\n\n### Medium — no browser-level test suite
Current tests cover deterministic metadata/reference helpers. They do not simulate React interactions, touch gestures, Supabase authorization, storage operations, OAuth, checkout or payments.

### Medium — public metadata propagation
The admin can persist metadata, but the storefront's banner/gallery renderers still use their own configured title fields. A later task must define exactly which public placements consume the media-library metadata to avoid surprising overrides.

## Clarification gates

Do not implement guessed rules for:
- payment proof review and when an order becomes paid;
- refund eligibility and authority;
- shipping zones, fees, carriers and delivery status;
- purchase cost, payment fees, operating expenses and net-profit formula;
- ad billing, campaign budgets and attribution.

## Recommended next convergence phase

1. Manually verify media editor open/save/reopen, swipe on a real touchscreen, keyboard navigation, and fail-closed delete behavior with an admin session.
2. Verify reference queries against the live Supabase schema and Storage policies; expand the inventory only from actual schema evidence.
3. Resolve concurrent config writes before enabling multiple administrators to edit the same config concurrently.
4. Create a separate approved specification for the visual page builder, including draft/published versions and rollback.
5. Create separate specs for commerce operations and marketing/finance after business-rule clarification.
