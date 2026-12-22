# Feature Specification: Panier et checkout invités avec zones tarifées

**Branch**: `003-guest-checkout-delivery-zones`  
**Date**: 2026-12-22  
**Status**: Approved for implementation; delivery-zone catalogue pending owner confirmation  
**Owner**: Project owner

## Outcome

Restore the approved legacy cart and checkout journey while adapting it to the current Sweety storefront and Supabase order pipeline. Any visitor can place an order without creating or signing into an account. Collect only the contact and fulfillment details required to deliver or hand over the order.

## Approved decisions

- Preserve the legacy cart and multi-step checkout structure.
- Remove email from the customer checkout form and from required validation / order payload.
- Guest checkout is allowed. Authentication is optional and must never block order creation.
- Collect customer full name and reachable phone number.
- For delivery, collect a selected active delivery zone, city/district and the delivery address/instructions required for fulfillment.
- Delivery zones and fees are configured in the existing `delivery_zones` table. Exact coverage and fees remain **[NEEDS CLARIFICATION]** and must not be invented or seeded until confirmed by the owner.
- Store pickup remains available. Pickup has no delivery fee unless the owner explicitly decides otherwise.
- Pickup payment methods: cash at pickup and MTN Mobile Money manual transfer with payment-proof flow.
- Delivery payment methods: cash on delivery and MTN Mobile Money manual transfer.
- Keep server-side pricing, promotion, stock, zone and order validation authoritative.
- Preserve saved-address convenience for signed-in customers, but never require sign-in to enter an address or submit an order.

## User stories

### US1 — Guest can place an order (P1)
As a visitor, I can buy without creating an account.
- Given an unauthenticated visitor with a valid cart, when they submit valid contact and fulfillment details, then the server creates the order.
- No login/register modal or auth guard may interrupt checkout.
- Name and phone are required; email is neither displayed nor required.
- A connected customer may still use saved addresses, but guest flow remains equally complete.

### US2 — Delivery zone determines the fee (P1)
As a customer, I choose the zone that matches my delivery location and see its fee before confirming.
- Only active non-pickup zones are offered for delivery.
- The UI displays zone name and fee and updates the total.
- The server resolves the selected zone and calculates the fee; client-submitted fee/total is never trusted.
- No production zone or fee is changed until owner confirms the list and tariffs.

### US3 — Pickup supports cash and MTN (P1)
As a customer collecting in store, I can pay in cash or by MTN Mobile Money.
- Pickup is selectable independently from delivery zones.
- Cash pickup creates a `cash_on_pickup` order.
- MTN pickup creates an order in `pending_verification` with the same secure payment-proof token flow used by delivery MTN.
- Pickup address/contact instructions remain visible in summary and confirmation.

### US4 — Clear and accessible checkout (P1)
- Keep the established steps: cart, contact details, delivery/pickup, order summary/payment, confirmation.
- Mobile-first layout, visible labels, inline validation, clear progress, keyboard access, visible focus, 44px+ practical touch controls and no horizontal overflow.
- Loading and error states prevent duplicate submission and explain recovery.

## Functional requirements

- **FR-001** Remove the email field, email validation, email copy and email payload dependency from checkout.
- **FR-002** Permit guest order creation through the existing server-side `orders-create` and `create_order` pipeline.
- **FR-003** Never gate cart/checkout/order creation on Supabase Auth; preserve optional signed-in saved addresses.
- **FR-004** Require full name and reachable phone number for every order.
- **FR-005** Delivery checkout must require a valid active delivery zone and fulfillment address details.
- **FR-006** Show active delivery zone names and server-authoritative fee previews; final fee is recomputed by `create_order`.
- **FR-007** Pickup must be available and support both cash and MTN Mobile Money.
- **FR-008** MTN pickup must use the existing hashed proof-token flow and pending-verification state; do not mark it paid before proof verification.
- **FR-009** Clear cart only after successful server order creation; protect against duplicate submits.
- **FR-010** Keep order confirmation and admin order records usable without a customer auth account.
- **FR-011** Do not invent zone coverage, fees, delivery promises or payment-provider behavior.
- **FR-012** Add automated checks for guest flow, no email requirement, pickup MTN, zone selection and secure server-side total calculation.

## Existing system findings

- Legacy checkout exists in `archive/legacy-storefront-20261217.html`.
- Current public storefront remains `public/storefront.html` inside `StorefrontFrame`.
- Edge Function `supabase/functions/orders-create/index.ts` already accepts `create_cod`, `create_cash_pickup`, and `create_mtn_manual` without requiring a user JWT; origin allowlisting is CORS protection, not user authentication.
- `create_order(jsonb)` validates customer name/phone, selected active zone, products/options/stock/promotions and computes `v_fee` from `delivery_zones.fee` server-side.
- Live `delivery_zones` currently contains only:
  - `Cotonou`, fee 1,000 FCFA, active, delivery.
  - `Retrait sur place`, fee 0, active, pickup.
- The legacy UI currently hides MTN for pickup even though the backend action already supports MTN manual payment independent of pickup.
- The current backend does not use customer email in the `create_order` contract.

## Out of scope

- Inventing or applying new delivery zones/tariffs before owner confirmation.
- Automatic MTN API collection; this remains manual transfer + proof review.
- Customer account creation, mandatory email capture, or order-history account linking for guests.
- Changing payment recipient/number, payment provider, refund policy or order status workflow.
- Deploying production changes without an explicit rollout approval.

## Unresolved owner decision

**[NEEDS CLARIFICATION]** Define delivery coverage and fee per zone (neighborhoods/communes grouped into zones, plus whether areas outside the defined coverage are unavailable or quoted manually).

## Success criteria

- **SC-001** An unauthenticated visitor can submit an order with name, phone and valid fulfillment details.
- **SC-002** Checkout contains no email input and does not validate or require email.
- **SC-003** Delivery fee shown to the customer matches the fee recomputed by the database.
- **SC-004** Pickup can be paid by cash or MTN; MTN remains pending verification until proof is approved.
- **SC-005** Connected customers retain optional saved-address convenience.
- **SC-006** Automated tests and build pass; live manual checkout tests are recorded separately.
