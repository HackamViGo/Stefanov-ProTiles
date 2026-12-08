---
kind: standard
id: contributing
title: "Contributing"
status: active
created: 2026-11-07
updated: 2026-11-26
owner: human
related:
  - ../runbooks/setup.md
  - ../runbooks/deployment.md
  - ../runbooks/troubleshooting.md
  - ../../ARCHITECTURE.md
---

## Contributing

## Branching

This repository does **not** define a mandatory branch naming scheme or default
trunk name in docs. Use a short-lived branch per change; keep `main` deployable.
Never push to `main`, force-push, or rewrite history without explicit owner
instruction.

## Commit messages

Commit subjects **must** use a conventional type. `commitlint` enforces
`feat`, `fix`, `refactor`, `chore`, or `docs` (optional scope in parentheses).
Merge commits matching `^Merge` plus a space are allowed. Empty type/subject is
an error.

```text
refactor: remove bathroom calculator route and price-list CTAs
chore(tooling): expand ESLint flat config and align TypeScript
fix(hooks): use English for stop-followup commit disclaimer
```

- Required types: `feat` | `fix` | `refactor` | `chore` | `docs`.
- No issue key unless your tracker uses one (`PROJ-123: fix(contacts): …`).

Write commit messages in **English**. User-facing site copy stays in
`content/*.json` (Bulgarian).

## CI and deploy

- CI (`.github/workflows/quality-gate.yml`): install → Playwright Chromium →
  `pnpm run check:ci`.
- Vercel runs `pnpm build` only. There is no staging — use Preview deployments.
- Empty `INQUIRY_WEBHOOK_URL` in Preview → The Hook POST returns 503 (expected).
- Issues via `gh` ([issue-tracker.md](../agents/issue-tracker.md)). There are
  no PR or issue templates in the repo.

## Before you merge

Gates and Husky: [workflows.md](../agents/workflows.md) (canonical commands) and
[setup.md](../runbooks/setup.md) (hook install + CI). Merge bar: green
`pnpm run check:push` locally; CI runs `pnpm run check:ci`.

Indentation and line endings follow the root
[`.editorconfig`](../../.editorconfig) (2 spaces, LF); editor extensions are
listed in [setup.md](../runbooks/setup.md).

## Dependency updates

Exact pins in `package.json`; after bump: `pnpm install`, `pnpm audit --prod`,
`pnpm run check:push` — [tech-stack.md](./tech-stack.md). Ask the owner before new
dependencies or major version bumps.

## Code structure (developers)

- **New page slug:**
  [add-page-slug.md](../runbooks/add-page-slug.md).
- **Layers and imports:** [ARCHITECTURE.md](../../ARCHITECTURE.md),
  `.cursor/skills/frontend/SKILL.md`, `.dependency-cruiser.cjs`.
- **Copy:** never hardcode Bulgarian in `.tsx`; use `content/`.
- **Docs:** non-`README` Markdown under the repo needs YAML frontmatter (see
  `scripts/validate-frontmatter.ts`).

## Ask the owner first

- Safeguards, test registry, CI / Husky config
- Webhook payload, CSP, or `project.config.json` routes
- New page slug, locale, or database/auth
- Repo docs that contradict each other

## Review

Pull request templates and mandatory human review steps are **not** defined in
this repository. Treat a green `pnpm run check:push` and a focused diff as the
technical bar; agree on reviewer rules with the repo owner.

## Documentation

When you add operational steps, prefer a `kind: runbook` file under
`docs/runbooks/` using [templates/runbook.md](../templates/runbook.md).
