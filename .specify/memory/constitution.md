# Sweety Business — Spec Kit Constitution

**Version:** 1.0.0  
**Status:** Engineering governance  
**Authority:** Subordinate to explicit owner instructions, applicable law, Supabase project controls and production access policies.

## 1. Product and change governance
- Preserve the existing React + Vite administration, static storefront shell, Supabase backend and GitHub Pages deployment unless an approved plan justifies a migration.
- Every feature must have a user-visible outcome, explicit scope, acceptance criteria and rollback path.
- Existing live storefront and commerce behavior must not be removed or replaced merely to simplify implementation.
- Never invent business rules for prices, stock, payment confirmation, refunds, delivery, customer data or advertising billing. Mark unknown decisions as clarification items.
- Do not deploy, merge, or perform irreversible production mutations unless explicitly authorized.

## 2. Security and privacy
- Supabase authorization must be enforced by RLS and trusted server-side functions, never by UI visibility alone.
- Browser code may contain only public/publishable keys. Never expose service-role keys, private credentials, customer secrets or payment tokens.
- Apply least privilege to admins, staff, customers, storage buckets and Edge Functions.
- Treat uploaded files, URLs, metadata and external integrations as untrusted input.
- Do not delete media or customer/order data when references or retention requirements are unknown.
- Sensitive customer and payment information must not be copied into analytics or logs.

## 3. Reliability and tests
- Define verification before implementation.
- Add regression checks for behavior changes where feasible.
- A successful Vite build is not proof that checkout, RLS, storage, OAuth or payment workflows work end to end.
- Never weaken existing verification checks to make a build pass.
- Mark tasks complete only with recorded evidence; distinguish automated checks from manual or production checks.

## 4. Architecture and simplicity
- Preserve the current React 18, Vite, React Router HashRouter and Supabase JS architecture.
- Keep storefront compatibility: public/storefront.html is a separately rendered storefront inside StorefrontFrame; cache-bust its iframe URL whenever its content changes.
- Reuse existing Supabase tables, buckets, components and helpers before adding parallel systems.
- Database changes require versioned migrations, RLS review, compatibility notes and a safe rollout/rollback plan.
- Prefer small, incremental changes over a wholesale rewrite.

## 5. Commerce and financial accountability
- Separate revenue, gross margin, operating costs, payment fees, refunds and net profit.
- Payment confirmation, refunds, ad billing and stock adjustments require server-side validation and auditability.
- External, billable, financial or irreversible actions require explicit approval and idempotency.
- Never report an order as paid, refunded, delivered or cancelled without authoritative persisted evidence.

## 6. Content and media integrity
- Media metadata must have one canonical source and be consistently loaded by admin editors and public placements.
- Prevent accidental deletion of media referenced by products, banners, galleries, campaigns or other published content.
- Draft content must not become public until an explicit publish action succeeds.
- Accessibility, responsive behavior, keyboard navigation and reduced-motion preferences are acceptance criteria for interactive UI.

## 7. Delivery
- Each feature has spec.md, plan.md and tasks.md.
- Plans identify exact files, data contracts, authorization, risks, tests and rollback.
- Tasks are dependency-ordered and verifiable.
- Run the repository verification/build pipeline before considering code work complete.
- Update docs when architecture, behavior, configuration or operations change.

## 8. Amendments
Amendments require a documented rationale and must not weaken security, privacy, commerce integrity or production approval boundaries.
