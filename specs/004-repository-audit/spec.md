# Feature Specification: Audit technique et fonctionnel de Sweety Business

**Branch**: `spec/004-repository-audit`  
**Date**: 2026-12-26  
**Status**: Draft — audit only; no implementation authorized  
**Owner**: Project owner

## Outcome

Produce an evidence-backed, file-by-file assessment of the current Sweety Business repository and its documented production integrations. Identify what exists, what is duplicated, incomplete, broken, risky, undocumented or unverified. Establish a trustworthy baseline before any corrective implementation.

## Scope

- Inventory the complete repository tree and classify application, storefront, backend, database, migrations, tests, workflows, assets, documentation and project-local skills.
- Map user-visible admin modules and public storefront journeys to their React components, standalone HTML/JS, Supabase tables, Storage buckets, RPCs and Edge Functions.
- Review every source file in the application and scripts; review SQL migrations and Edge Functions; inspect representative assets and configuration where relevant.
- Trace critical workflows end to end: authentication/authorization, catalogue and media, cart/guest checkout, delivery/pickup, payment proof and review, order lifecycle, stock, analytics/ads and financial reporting.
- Compare existing specs/plans/tasks/checklists against current source and CI evidence.
- Identify duplicated code, parallel data sources, dead code, unused dependencies, stale configuration, missing tests and documentation drift.
- Review security and privacy boundaries, especially RLS, Storage policies, public Edge Functions, privileged RPCs, uploaded content, logs and customer/payment data.
- Produce prioritized findings with severity, exact file paths and line ranges where available, evidence, impact, reproduction/verification method and recommended next specification.

## Audit principles

- Read-only against application code, database schema/data, payment systems and production configuration.
- Do not deploy, merge, modify production data, alter policies, change secrets, send messages, create test orders or trigger payments.
- Documentation artifacts for this audit may be added on this dedicated branch only.
- Distinguish repository evidence, previously documented production evidence, live evidence and assumptions.
- Do not claim runtime behavior from static inspection or a green build alone.
- Do not label expected policy overlap as an exploitable vulnerability without proof.
- Do not invent business rules for pricing, stock, delivery, payment, refunds, ad billing or profit.
- Preserve the React/Vite, HashRouter, Supabase and standalone storefront architecture unless a later approved feature spec justifies change.

## Prioritized audit workstreams

1. **P0 — Source-of-truth and release integrity**: migration history drift, deployment workflows, storefront iframe/cache behavior, environment configuration and current CI.
2. **P0 — Commerce continuity**: compare approved guest-checkout spec with current storefront, server order function, database RPC and payment-proof flow.
3. **P1 — Security and privacy**: RLS policies, table grants, SECURITY DEFINER functions, Storage access, admin checks, public endpoint abuse and sensitive-data exposure.
4. **P1 — Admin and content**: module inventory, CRUD coverage, media reference graph, publish/draft semantics, destructive operations and role enforcement.
5. **P1 — Reliability and testing**: automated test coverage, browser/device gaps, failure recovery, concurrency, idempotency and observability.
6. **P2 — Analytics and financial correctness**: source and definitions for revenue, cost, fees, refunds, ad spend, margin and net profit.
7. **P2 — Maintainability**: duplication, dead code, dependency hygiene, accessibility, performance and documentation.

## Deliverables

- Repository inventory and architecture map.
- Feature-to-code/data/test traceability matrix.
- File-by-file audit ledger with reviewed / not reviewed status.
- Findings register: ID, severity, confidence, evidence, impact, recommended action and verification.
- Existing Spec Kit artifact consistency analysis.
- Prioritized remediation roadmap, with separate follow-up specs for independent workstreams.
- Explicit residual unknowns and production checks that cannot be performed from repository access.

## Acceptance criteria

- **AC-001** Every tracked source/configuration/documentation file is accounted for in the inventory, with explicit exclusions for generated/binary/vendor files.
- **AC-002** Every public/admin feature listed in the README is mapped to source files and relevant data/backend contracts or marked unresolved.
- **AC-003** Each critical commerce/security flow has a documented caller → server/RPC → persistence → response path.
- **AC-004** Existing specs 001, 002 and 003 are compared against current implementation and CI evidence.
- **AC-005** Every finding includes evidence and a confidence level; unverified hypotheses are clearly marked.
- **AC-006** No application code, production data, policies, secrets or deployments are changed.
- **AC-007** Audit completion is not claimed while any in-scope source file remains unreviewed or any critical path lacks a documented verification status.

## Known starting signals (to re-verify)

- README documents React 18 + Vite admin, HashRouter, separate `public/storefront.html` iframe, Supabase and GitHub Pages.
- README documents project-local Spec Kit skills and a constitution under `.specify/`.
- Spec 003 records an approved guest checkout with no email, guest orders, delivery zones, pickup cash/MTN and server-authoritative pricing.
- The current storefront source inspected at audit start contains a legacy WhatsApp-oriented configuration and does not yet demonstrate the approved guest checkout UI; recent commits include a revert labelled “restore stable storefront before checkout”. This must be fully traced before concluding the regression.
- Existing security audit documents 16 historical Supabase migration files absent from the repository; live state must be rechecked before any database operation.
- Current CI success is not proof of end-to-end checkout, payment, RLS or Storage behavior.

## Out of scope

- Implementing fixes.
- Rewriting architecture.
- Applying or generating production migrations.
- Resetting or seeding databases.
- Testing with real customer data or financial transactions.
- Changing delivery zones, prices, payment recipients, refund rules or financial formulas.

## Release gate

This audit is complete only after the ledger is fully reconciled, critical flows have evidence-based status, findings are prioritized, and a separate implementation spec is approved by the owner.
