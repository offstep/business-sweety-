# Implementation Plan: [FEATURE]

**Branch**: [NNN-feature]  
**Spec**: [spec.md](./spec.md)

## Summary
## Technical context
- Frontend: React 18 + Vite + React Router HashRouter
- Storefront: public/storefront.html embedded by StorefrontFrame
- Backend: Supabase Auth, Postgres, RLS, Storage, Edge Functions
- Tests: scripts/verify.mjs, scripts/verify-storefront.mjs; no dedicated test runner configured
- Deploy: GitHub Pages via GitHub Actions
## Constitution gate
- [ ] Existing behavior preserved
- [ ] Server-side authorization / RLS reviewed
- [ ] No secrets exposed
- [ ] Data integrity and rollback addressed
- [ ] No unapproved production mutation
## Research and decisions
| Question | Evidence | Decision | Rationale |
|---|---|---|---|
## Architecture and data model
## API / contracts
## Files affected
## Testing and verification
## Rollout, migration and rollback
## Risks and mitigations
