# Spec Kit — Sweety Business

This repository uses a project-local Spec-Driven Development workspace adapted to the Sweety Business architecture.

## Project-local skills

The nine Codex skill entry points are stored in `.agents/skills/speckit-*/SKILL.md`:
- specify
- clarify
- plan
- tasks
- implement
- analyze
- checklist
- converge
- constitution

These instructions are versioned in Git and can be read directly by an agent working in this repository. They preserve the React/Vite + HashRouter + Supabase architecture and the separate `public/storefront.html` iframe.

## Official Spec Kit CLI (optional)

The official CLI is a developer tool, separate from the repository's skill files. Install it in a local development environment with Python 3.11+ and uv:

```bash
uv tool install specify-cli
specify --version
specify integration install codex
```

Official project: https://github.com/github/spec-kit

The CLI is not installed in the ChatGPT execution environment. The committed skills, templates and feature artifacts are already available in this repository; the CLI is optional for reading and following this workflow.

## Workflow

For each feature:
1. `$speckit-specify` — inspect existing code and define user value and acceptance criteria.
2. `$speckit-clarify` — resolve high-impact unknowns; keep unresolved decisions explicit.
3. `$speckit-plan` — research architecture, data contracts, permissions, migrations, rollback and tests.
4. `$speckit-tasks` — create ordered, verifiable tasks.
5. `$speckit-implement` — execute approved tasks incrementally and run tests.
6. `$speckit-analyze` — check consistency across spec, plan, tasks and constitution.
7. `$speckit-checklist` — create release/acceptance checks.
8. `$speckit-converge` — compare actual implementation with acceptance criteria and append remaining work.

Feature artifacts live in `specs/NNN-feature-name/`. Project engineering principles live in `memory/constitution.md`.

## Governance boundaries

- This engineering constitution does not override product ownership or financial authorization.
- Never invent payment, refund, stock, shipping, ad-spend or profit rules.
- RLS and server-side authorization are required; frontend-only checks are insufficient.
- Production database mutations, payments, refunds, campaigns with spend, resets and irreversible operations require explicit approval.
- Mark a task complete only with verifiable evidence. A successful build is not a substitute for browser, device or live integration tests.
