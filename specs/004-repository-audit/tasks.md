# Tasks: Sweety Business repository audit

## Phase 0 — Baseline and governance

- [x] T001 [P] Confirm repository identity and default branch — `offstep/business-sweety-`, `main`.
- [x] T002 [P] Read README, package scripts and project constitution.
- [x] T003 [P] Discover project-local Spec Kit skills and confirm the intended specify → clarify → plan → tasks → analyze → converge workflow.
- [x] T004 [P] Inventory top-level repository tree and existing specs 001–003.
- [ ] T005 Record baseline commit SHA, full path inventory and generated/binary exclusions.
- [ ] T006 Inspect templates and remaining project-local Spec Kit skill guidance.

## Phase 1 — Existing specification convergence

- [x] T007 [P] Compare spec 003 guest checkout requirements with current storefront source — preliminary mismatch found; complete line-by-line trace remains.
- [x] T008 [P] Review spec 001 analysis and Supabase security audit.
- [ ] T009 Review spec 001 spec/plan/tasks/checklists and spec 002 spec/plan/tasks/checklist.
- [ ] T010 Compare all requirements with current implementation and CI evidence; record status per requirement.

## Phase 2 — Application inventory

- [ ] T011 [P] Review application entry points, App routes, config and layouts.
- [ ] T012 [P] Review every admin page and shared admin component.
- [ ] T013 [P] Review every shared component, hook, library and style file.
- [ ] T014 Map README routes to actual route definitions and authorization guards.
- [ ] T015 Identify duplicate helpers, dead code, stale paths and inconsistent data access.

## Phase 3 — Storefront and commerce trace

- [ ] T016 [P] Review the complete storefront HTML, config and iframe/cache-bust coupling.
- [ ] T017 [P] Trace guest delivery, pickup cash, pickup MTN and signed-in saved-address paths against spec 003.
- [ ] T018 Trace orders-create → create_order RPC → order/order_items/stock persistence.
- [ ] T019 Trace MTN proof submission → payment record → admin review → order status.
- [ ] T020 Trace order status changes, cancellations, stock restoration and auditability.
- [ ] T021 Verify whether SebPay stubs are unreachable/retired or still referenced by the app.

## Phase 4 — Supabase security and schema

- [ ] T022 [P] Inventory all SQL migrations and reconstruct their chronological intent.
- [ ] T023 [P] Inventory every Edge Function, auth mode, origin behavior and privileged database/storage action.
- [ ] T024 Map public tables, views, RPCs, RLS policies, grants and Storage buckets/policies from repository evidence.
- [ ] T025 Reconcile previously reported 16 missing migrations against current live migration history, if authorized read-only access is available.
- [ ] T026 Test or mark unverified every critical authorization boundary; do not infer safety from RLS enabled alone.

## Phase 5 — Tests, CI and operations

- [ ] T027 [P] Inventory all test files and map assertions to acceptance requirements.
- [ ] T028 [P] Inspect verify scripts, package lock, dependency versions and CI workflow behavior.
- [ ] T029 Inspect deployment workflow, environment variables, PWA cache and service-worker update behavior.
- [ ] T030 Identify browser/device/integration test gaps and manual QA requirements.

## Phase 6 — Synthesis and Spec Kit analysis

- [ ] T031 Build the file-by-file review ledger with reviewed/partial/unreviewed state.
- [ ] T032 Build feature-to-code/data/test traceability matrix.
- [ ] T033 Write evidence-backed findings with severity, confidence, impact, exact path/line and verification method.
- [ ] T034 Separate production-confirmed findings from repository-only findings and hypotheses.
- [ ] T035 Prioritize follow-up feature specs and approval-gated production work.
- [ ] T036 Run Spec Kit analyze against constitution, spec, plan, tasks and evidence.
- [ ] T037 Complete convergence checklist and report residual unknowns to owner.

## Approval gates

- No application code changes in this audit.
- No production database, payment, customer, inventory or advertising mutations.
- No deployment, merge or pull request merge.
- Owner approval is required before any follow-up implementation or production operation.
