# Findings — Sweety Business repository audit

**Status:** Preliminary, repository-source evidence only  
**Baseline:** `main` at `55ec3200286561a2c9ddc913df4fc3076f1ada99`  
**Audit branch:** `spec/004-repository-audit`  
**Inventory:** 169 tracked blobs in the recursive Git tree; tree response was not truncated.  
**Scope note:** No live Supabase read-only session was used in this pass. Production state is not inferred from repository code.

## F-001 — Public cart has no online checkout path (P1, high confidence)

**Evidence**
- `public/storefront.html:412-414` renders the cart and its only order CTA is a WhatsApp link conditional on `CONFIG.whatsapp`.
- `public/storefront.html:174` initializes `CONFIG.whatsapp` to an empty string.
- When that value is empty, the cart renders “Renseignez CONFIG.whatsapp pour activer la commande.” rather than an order form.
- The inspected storefront script has no call to the `orders-create` Edge Function and no customer details / delivery / pickup / payment selection flow.
- `public/storefront-config.js` contains only the Supabase URL and publishable key.
- By contrast, `specs/003-guest-checkout-delivery-zones/spec.md` requires guest checkout, no email, delivery zones, pickup cash and pickup MTN.

**Impact**  
A visitor cannot complete an order through the intended online checkout on the current source. The backend capability does not make the feature usable when the public storefront is not connected to it.

**Verification**  
Static source inspection on `main`; no live transaction was attempted.

**Recommended follow-up**  
Create a dedicated Spec-Kit remediation for restoring the guest checkout UI and wiring it to the existing order function only after a separate implementation approval. Do not change zone fees without owner confirmation.

## F-002 — Existing checkout acceptance requirements are not covered by automated tests (P1, high confidence)

**Evidence**
- `package.json` runs `node --test`, `scripts/verify.mjs` and `scripts/verify-storefront.mjs`.
- The repository contains one Node test file: `tests/media-metadata.test.mjs`.
- `scripts/verify-storefront.mjs` validates storefront script syntax, public Supabase configuration, absence of secret-key strings/demo content, metadata rendering and home-section wiring. It does not assert guest checkout, no-email form, delivery-zone selection, pickup MTN, order creation, duplicate-submit protection or proof submission.
- `specs/003-guest-checkout-delivery-zones/tasks.md` marks T005/T018 as complete, but the current verifier does not contain those behavioral assertions.

**Impact**  
The build can pass while the checkout journey is missing. This is consistent with the regression identified in F-001.

**Recommended follow-up**  
Add tests against the public checkout contract and server-side order actions before any checkout implementation is considered complete. Keep browser/E2E and production manual tests distinct.

## F-003 — Public order creation endpoint relies on origin allowlisting without caller authentication (P2, high confidence; abuse exposure)

**Evidence**
- `supabase/config.toml` sets `verify_jwt = false` for `orders-create`.
- `supabase/functions/orders-create/index.ts` rejects origins outside an allowlist, then creates a service-role client and calls `create_order`.
- The allowlist controls browser CORS behavior; it does not authenticate a caller or prevent direct HTTP requests with a forged/missing Origin header.
- The existing `specs/001-admin-unification/security-audit.md` independently notes that origin checks are not user authentication and recommends abuse controls / idempotency.

**Impact**  
The guest endpoint is intentionally public, but it needs server-side abuse mitigation. This is not evidence that pricing or stock validation is bypassable: the function delegates to the database RPC, whose live body was not re-inspected in this audit pass.

**Recommended follow-up**  
Before exposing checkout again, assess rate limits, bot mitigation, payload bounds, idempotency, logging/privacy and RPC-side validation. Do not require login as a shortcut because guest checkout is an approved requirement.

## F-004 — MTN proof endpoint is public for customer submissions; admin actions are separately authenticated (P2, medium-high confidence)

**Evidence**
- `supabase/config.toml` sets `verify_jwt = false` for `mtn-payment-proof`.
- `supabase/functions/mtn-payment-proof/index.ts` requires an order number and a long payment token, hashes the token and compares it with `orders.payment_proof_token_hash`; it restricts proof files to JPG/PNG/WEBP up to 5 MiB.
- The same function calls `requireAdmin` for `admin_list` and `admin_review`, validating the bearer token with `auth.getUser()` and requiring `profiles.role = 'admin'`.

**Impact**  
The public proof submission is a deliberate token-based guest workflow, not an anonymous admin endpoint. Remaining concerns include rate limiting, concurrent proof-submission races and atomicity across payment/order updates; no exploit was demonstrated.

**Recommended follow-up**  
Add abuse controls and concurrency/idempotency tests; consider making payment/order state transitions atomic in a database function.

## F-005 — SebPay functions are retired stubs, not payment integrations (P3, high confidence)

**Evidence**
- `supabase/functions/sebpay-checkout/index.ts` and `sebpay-webhook/index.ts` both return HTTP 410 with a message that SebPay is no longer available.
- `supabase/config.toml` still declares both functions with `verify_jwt = false`.

**Impact**  
The endpoints remain deployed/configured surfaces but do not implement payment processing. Their current behavior is explicit retirement, not a working payment provider.

**Recommended follow-up**  
Keep them documented as retired until a full-repository reference scan and live deployment inventory confirm whether they can safely be removed. Do not remove during this audit.


## F-006 — Legacy all-in-one SQL script can restore public order RPC grants (P1, high confidence)

**Evidence**
- `sql/00_TOUT_EN_UN.sql:194-196` revokes grants from `public`, then explicitly grants `create_order(jsonb)` and `get_order(text,text)` to `anon, authenticated`.
- The later tracked hardening migration `supabase/migrations/20261209140000_security_hardening_views_and_internal_functions.sql` revokes those grants from `public, anon, authenticated` and grants execution only to `service_role` for both functions.
- The same root SQL script describes itself as safe to rerun, although rerunning it after the hardening migration would reintroduce the earlier grants.
- The current Edge Function `orders-create` uses a service-role client to call `create_order`.

**Impact**  
An operator following the all-in-one script's rerun instructions could undo the later least-privilege hardening and expose direct execution of privileged order functions to API roles. This is a source-level migration/runbook conflict; live grants were not inspected in this pass.

**Recommended follow-up**  
Mark the all-in-one SQL file as historical/non-rerunnable or update it through a reviewed migration strategy. Reconcile it with the canonical ordered migration history before any fresh install or production SQL operation.

## Verification boundaries

- This report is based on source files and versioned specifications on GitHub.
- Live database schema, RLS, Storage policies, deployed Edge Function versions and actual checkout behavior remain unverified here.
- No production data or code was changed; the only audit-branch change is documentation.
