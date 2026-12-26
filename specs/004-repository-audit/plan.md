# Audit Plan: Sweety Business repository

**Branch**: `spec/004-repository-audit`  
**Spec**: [spec.md](./spec.md)

## Method

1. Establish a fixed baseline commit and enumerate all tracked paths.
2. Read the constitution, Spec Kit skills/templates and existing feature artifacts.
3. Group files into bounded review batches; record exact paths and review status in the audit ledger.
4. Map the application shell, routes, admin modules, public storefront and shared libraries.
5. Trace each critical user journey through UI, Edge Function/RPC, tables, policies and Storage.
6. Inspect SQL migration chronology and compare the repository list with the previously recorded production migration history; do not mutate production.
7. Inspect workflows, package scripts, test files and latest CI runs.
8. Cross-check each existing feature spec against current code and tests.
9. Run consistency analysis across this spec, the findings register and the constitution.
10. Publish a prioritized remediation backlog as separate feature specs; request clarification only for owner-controlled business rules.

## Architecture boundaries

- Admin: React 18, Vite, React Router HashRouter.
- Storefront: standalone `public/storefront.html`, embedded by `src/components/StorefrontFrame.jsx`; inspect cache-busting coupling.
- Backend: Supabase Auth, PostgreSQL, RLS, Storage, RPC and Edge Functions.
- Delivery: GitHub Actions and GitHub Pages with custom domain.
- No framework or database-provider migration is in scope.

## Evidence rules

For each reviewed file, record:
- path and current blob SHA;
- responsibility and callers/dependencies;
- relevant requirements/spec links;
- data contracts and authorization boundary;
- tests/CI evidence;
- findings with line references;
- review status: reviewed, partially reviewed, or not reviewed.

For each critical flow, record:
- entry point and preconditions;
- client payload and validation;
- server-side validation and privileged operations;
- tables/RPC/Storage touched;
- authorization and abuse controls;
- success/error/duplicate/retry behavior;
- automated and manual verification evidence.

## Workstream sequencing

### A. Baseline and governance
README, constitution, templates, project-local skills, specs 001–003, package scripts, lockfile, full tree, CI and deployment workflows.

### B. Application and admin
Entry point, app routes, layouts, common admin primitives, every admin page, shared components, hooks, libraries and styles.

### C. Storefront and commerce
Storefront HTML/config, iframe wrapper, archived checkout references (if present), cart/checkout logic, order creation, database RPC, payment proof and order administration.

### D. Supabase and security
Config, every migration, every Edge Function, policy/grant/function definitions, Storage buckets/policies, Auth settings and previously recorded advisor results.

### E. Quality and operations
Tests, verification scripts, deployment workflows, PWA/service worker, asset handling, performance/accessibility and operational documentation.

### F. Synthesis
Requirement traceability, duplication map, severity-ranked findings, unresolved owner decisions, follow-up specs and release checklist.

## Risk controls

- Read-only production posture.
- No credentials or secret values copied into audit artifacts.
- No customer PII, payment proof or order payloads copied into reports.
- No unverified production claims.
- No broad “all secure” or “fully working” statements from RLS enabled/build green alone.
- No speculative cleanup of migrations, policies, indexes or duplicate code.

## Rollback

No application or production changes are planned. Audit documents are isolated on `spec/004-repository-audit`; discard the branch if the owner does not want the audit artifacts.
