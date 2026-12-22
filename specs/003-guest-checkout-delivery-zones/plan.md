# Implementation Plan: Panier et checkout invités avec zones tarifées

**Branch**: `003-guest-checkout-delivery-zones`  
**Spec**: [spec.md](./spec.md)

## Summary

Restore the legacy cart/checkout experience on the current storefront, remove email as a checkout dependency, allow guest orders, make pickup MTN available, and use the existing delivery-zone model for server-authoritative fees. The owner must approve coverage and tariffs before live zone rows are changed.

## Existing architecture

- Public checkout: `public/storefront.html`, embedded by `src/components/StorefrontFrame.jsx`.
- Legacy reference: `archive/legacy-storefront-20261217.html`.
- Order endpoint: `supabase/functions/orders-create/index.ts`, service-role RPC call.
- Database function: `public.create_order(jsonb)`, server-side zone fee, pricing, promotion and stock validation.
- Delivery table: `public.delivery_zones`.
- Admin order view: `src/pages/admin/Orders.jsx`.
- MTN proof endpoint: `supabase/functions/mtn-payment-proof/index.ts`.

## Key decisions

1. Keep the existing React/Vite + standalone storefront architecture; no framework rewrite.
2. Do not add email to the order/customer payload; keep the required customer identity to name and phone.
3. Guest creation already works at the Edge Function/RPC layer; inspect and remove any frontend auth guard only.
4. Preserve signed-in address saving as an optional enhancement, not a prerequisite.
5. Pickup MTN reuses `create_mtn_manual`, `pending_verification`, hashed proof token and existing proof upload.
6. Keep delivery-zone data in `delivery_zones`; do not trust client fee/total.
7. Keep current live zone rows untouched until owner approves a concrete zone/fee schedule.

## UX approach

Use the UI/UX Pro Max guidance:
- Mobile-first, clear step progress, one primary action per step.
- Visible labels and inline field errors; no placeholder-only labels.
- Strong focus visibility, semantic controls, keyboard operation and accessible status announcements.
- Minimum comfortable touch targets, spacing, no horizontal overflow.
- Show the selected zone, fee and final total distinctly.
- For pickup, clearly show pickup address and both payment options.
- Disable submission while processing and retain cart on failure.

## Files expected to change

- `public/storefront.html`
- `src/components/StorefrontFrame.jsx` (cache-bust after storefront changes)
- `supabase/functions/orders-create/index.ts` only if backend contract needs a justified adjustment
- `scripts/verify-storefront.mjs` and targeted test files
- `specs/003-guest-checkout-delivery-zones/**`
- Possibly a new SQL migration only if inspection proves the current schema cannot represent approved zones; prefer reusing `delivery_zones`.

## Security and data

- Public guest endpoint must remain server-authoritative and use the service-role key only server-side.
- Origin allowlist is not authentication; do not treat it as abuse prevention. Add appropriate rate limiting/idempotency only if a concrete safe design is available and tested.
- No secrets or payment tokens in browser logs.
- Do not mark MTN orders paid at creation.
- Keep payment proof tokens hashed in database; return raw token only to the intended checkout response.
- Ensure guest orders remain visible to admins and do not accidentally grant guests direct read access to order tables.

## Verification

- Static regression tests: no email form/validation; no auth redirect/guard; guest submit calls orders-create; pickup includes cash + MTN; zone fee label and server-side fee contract remain.
- Unit/integration tests for order payload and pickup/payment action mapping.
- Run `npm test`, `npm run verify`, `npm run build`.
- Inspect function code and live SQL definition; verify zone fee is server-computed.
- Manual QA on phone and desktop for guest delivery, guest pickup cash, guest pickup MTN, signed-in saved address, network failure and duplicate click.
- Do not claim live end-to-end success from static tests/build alone.

## Rollback

Revert storefront/Edge Function commits and cache version. Do not roll back or delete customer orders. No live delivery-zone data changes are included in this implementation tranche.
