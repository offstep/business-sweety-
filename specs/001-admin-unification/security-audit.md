# Audit Supabase en production — Sweety Business

**Date:** 2026-12-22  
**Project:** `prwxezelazbaiifpntne` — région `eu-west-1`  
**Status:** Live inspection + three additive hardening migrations applied and verified.

## Executive summary

The live database contains 30 public tables. All 30 currently have RLS enabled. The Storage bucket and policy inventory, live Edge Functions, function grants, table grants, migration history and Supabase security/performance issues were inspected.

RLS being enabled is positive, but it does not by itself prove correct access. The audit found excess table privileges (now removed from existing public tables), function exposure requiring context-aware review, missing Storage policies for the admin media library (now added), password protection disabled, policy overlap warnings and migration-source drift.

## 1. Database and RLS

- 30 tables in `public`; all 30 have RLS enabled.
- None of the 30 tables currently has FORCE ROW LEVEL SECURITY. Service-role / owner behavior must therefore be reviewed separately.
- Sensitive tables include `orders`, `order_items`, `payments`, `customers`, `customer_addresses`, `profiles` and `support_reports`.
- The inspected policies scope customer addresses to `auth.uid()`; payments, orders and customer records are protected by admin checks; support reports are admin-only.
- `storefront_visuals` is publicly readable. Keep drafts, unpublished content and private media metadata out of this public JSON document.

### Excess table privileges

Live ACL inspection initially confirmed that `anon` and `authenticated` had unnecessary `TRUNCATE`, `REFERENCES`, `TRIGGER` and `MAINTAIN` privileges on public tables. For example, `has_table_privilege('anon','public.orders','TRUNCATE')` and `has_table_privilege('authenticated','public.payments','TRUNCATE')` initially returned true.

RLS does not filter TRUNCATE. PostgREST does not expose arbitrary TRUNCATE operations as ordinary table endpoints, and the roles do not have CREATE on schema public, so this is not evidence that an unauthenticated visitor can currently empty the tables through the storefront. It was an excessive privilege grant; the following migration removes it from the existing public tables while preserving CRUD privileges.

**Applied:** migration `20261222095245_revoke_excess_public_table_privileges` revoked `TRUNCATE`, `REFERENCES`, `TRIGGER` and `MAINTAIN` from `anon` and `authenticated` on all existing public tables, preserving CRUD grants. It also updates default privileges for tables created by `postgres`. **Verification:** aggregate `has_table_privilege` checks now report zero public tables with anon TRUNCATE, authenticated TRUNCATE, anon REFERENCES or authenticated TRIGGER.

**Residual:** the tool could not alter default privileges owned by `supabase_admin` (Postgres returned permission denied). Those defaults still include DDL-level grants for anon/authenticated on future tables created under that owner. A role-owner-level remediation remains open.

## 2. Storage buckets

| Bucket | Public | Limit | Assessment |
|---|---:|---:|---|
| `media` | Yes | None configured | Public storefront assets; code enforces file sizes but the bucket itself has no MIME/size restrictions. |
| `payment-proofs` | No | 5 MiB | Private; JPG/PNG/WebP allowlist. |
| `store-themes` | No | 50 MiB | Private upload; active theme assets are publicly readable through a policy. |
| `support-reports` | No | 12 MiB | Private; admin read/upload/delete policies. |

### Media bucket policy gap — fixed

Before this audit, the `media` bucket had an admin upload policy but no admin SELECT policy for listing and no admin DELETE policy. The admin media library calls Storage `.list()` and `.remove()`, so these operations were not fully authorized by the live policy set.

Applied additive migration `20261222095040_add_admin_media_read_delete_policies`:
- `Admins can list Sweety media`: SELECT only in bucket `media`, for authenticated users whose `profiles.role = 'admin'`.
- `Admins can delete Sweety media`: DELETE only in bucket `media`, with the same admin predicate.

**Verification:** both policies are present in live `pg_policies` with role `authenticated` and bucket predicate `bucket_id = 'media'`. Public bucket downloads were not changed. End-to-end Storage API testing with an actual admin session remains required.

## 3. Security-definer functions

| Function | Live execution grants | Assessment |
|---|---|---|
| `is_admin()` | anon + authenticated | Returns only whether `auth.uid()` maps to an admin profile; used by RLS policies. Do not revoke blindly or public reads may fail. Search path is pinned to `pg_catalog, public`. |
| `record_ad_event(uuid,text)` | anon + authenticated | Intentionally callable by storefront to record impressions/clicks; accepts only those two event types and active ads. No rate limit/session proof was found, so metrics can be spammed. |
| `admin_set_order_status(uuid,text)` | authenticated | Body checks `is_admin()` and status allowlist; it locks the order and restores/deducts stock on cancellation transitions. No status-transition matrix or status audit history was found. Search path is now pinned to `pg_catalog, public`. |
| `create_order(jsonb)` | service_role only | Correctly unavailable to anon/authenticated; validates customer, zone, items, product availability, options, promotions and pricing in the database. Search path is now pinned to `pg_catalog, public`. |

The Supabase advisor reports two public-executable and three authenticated-executable security-definer findings. These are warnings, not proof of exploitable access: each function body and its purpose must be considered before changing grants. The search paths for `admin_set_order_status`, `create_order` and `record_ad_event` have now been pinned to `pg_catalog, public`; `is_admin` already had this setting. Execution grants remain unchanged because the public RLS helper and ad tracking endpoint are currently used by the application.

## 4. Auth

Supabase Security Advisor reports **Leaked Password Protection Disabled**. Enable the HaveIBeenPwned compromised-password check in Auth settings after confirming the intended password policy. This setting was not changed in this pass.

## 5. Edge Functions and source control

Live functions:
- `orders-create` — ACTIVE, `verify_jwt=false`; live source matches the repository file byte-for-byte. It uses a service-role client and an origin allowlist; origin checks are CORS controls, not authentication. Guest checkout therefore still needs abuse controls such as rate limiting / anti-bot protection and robust idempotency.
- `mtn-payment-proof` — ACTIVE, `verify_jwt=false`; customer proof submission uses an order-specific hashed token; admin actions validate the bearer token with `auth.getUser()` and check `profiles.role='admin'`. Source was missing from GitHub and has now been copied into `supabase/functions/mtn-payment-proof/index.ts`.
- `sebpay-checkout` and `sebpay-webhook` — ACTIVE stubs that return HTTP 410 because SebPay is no longer available. Their deployed source is now versioned in the repository.

`supabase/config.toml` now records the project reference and each deployed function's `verify_jwt` setting. No function was redeployed in this audit.

## 6. Advisor findings

Supabase currently reports:
- 2 public-executable SECURITY DEFINER functions.
- 3 authenticated-executable SECURITY DEFINER functions.
- Leaked Password Protection disabled.
- 83 multiple-permissive-policy findings (mostly the expected overlap between `admin all` and `public read` policies; primarily a query-plan/performance cleanup, not 83 distinct vulnerabilities).
- 18 unindexed foreign keys.
- 2 RLS init-plan warnings (`profiles`, `support_reports`).
- 1 unused index on `store_analytics_events`.

The 18 unindexed foreign keys are on: `option_types`, `option_values` (2), `order_items` (2), `orders` (4), `payments`, `product_variant_size_availability` (2), `promotion_products`, `promotions`, `store_themes`, `supplement_template_option_types`, `supplements`, and `support_reports`.

## 7. Migration source-of-truth drift

Before this pass, live Supabase had 24 migration-history entries while GitHub contained only 8 SQL migration files. After applying and versioning the three hardening migrations, live history has 27 entries and the repository has 11 SQL migration files. **16 historical migration files are missing from the repository.**

This is a release/governance risk: a fresh environment cannot reliably reconstruct production from the repository alone. Do not run `db reset`, rebuild production from repo migrations, or merge speculative SQL until the missing history is recovered or a baseline strategy is approved.

## 8. Prioritized remediation

1. Reconcile the 16 missing migration files and establish one migration source of truth.
2. Revoke unused DDL-level table privileges from `anon` / `authenticated` while preserving required Data API grants.
3. Review function execution grants with regression tests; retain functions required by RLS and storefront. Search paths for all inspected SECURITY DEFINER functions are now pinned.
4. Add rate limiting / abuse controls for public checkout and ad-event tracking.
5. Enable leaked-password protection.
6. Add missing foreign-key indexes based on query workload; avoid blindly adding all indexes without checking existing indexes and write costs.
7. Consolidate duplicate permissive policies carefully, preserving public catalog reads and admin access.
8. Add order-status audit history and a valid transition matrix.
9. Add bucket-level MIME/size restrictions for `media` after checking existing file types and upload UX.

## Boundaries

No payment, refund, order, customer or inventory data was modified. No Edge Function was deployed. The only live database change was the two additive admin-only Storage policies described above.
