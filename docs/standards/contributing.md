---
kind: standard
id: contributing
title: "Contributing"
status: active
created: 2026-11-07
updated: 2026-11-18
owner: human
related:
  - ../runbooks/setup.md
  - ../runbooks/deployment.md
  - ../runbooks/troubleshooting.md
  - ../runbooks/add-marketing-page.md
  - ../../ARCHITECTURE.md
---

## Contributing

## Branching

This repository does **not** define a mandatory branch naming scheme or default
trunk name in docs. Use a short-lived branch per change; keep `main` deployable.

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

## Before you merge

Minimum bar enforced locally:

| Stage        | Command                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Every commit | `pnpm run check:pre-commit` (gate runner `--profile=commit`: fast static checks, no tests/build/e2e; Husky **pre-commit**) |
| Push         | `pnpm run check` (gate runner tier 2: all checks, build, e2e; Husky **pre-push**)                                          |

Recommended before merging a feature branch: **`pnpm run check`** (the same
tier 2 gate as Husky **pre-push** and CI: frontmatter, audits, one clean
production build, Playwright on that build). `pnpm run check:pre-commit` is the
fast static set Husky runs on every commit. `pnpm run check:light` is the older
full-repo set without build and e2e. `pnpm run check:commit` is tier 1 (staged
paths) for selective / agent use — it is **not** what Husky pre-commit runs.

`check:light` includes ESLint (zero warnings), **Prettier** (`format:check`),
Stylelint + unused presentation CSS scan, plain `tsc`, **Next.js TypeScript
plugin** (`check:next-typescript`), knip, jscpd, dependency-cruiser, test
assertion floor + bypass gates, Vitest layout/contract buckets with coverage
(`test:coverage` + floor), TSDoc, content-layout, and src-layer placement
scripts (see `package.json` script `check:light` and ADR-0003 enforcement).
Full `check` (pre-push / CI) adds frontmatter, remaining audits, one clean
`build`, e2e, Vitest coverage and `check:next-typescript`. The pre-commit set
(`check:pre-commit`) leaves those out, so a commit is much faster than a push.

Indentation and line endings follow the root
[`.editorconfig`](../../.editorconfig) (2 spaces, LF); editor extensions are
listed in [setup.md](../runbooks/setup.md).

## Dependency updates

Exact pins in `package.json`; after bump: `pnpm install`, `pnpm audit --prod`,
`pnpm run check` — [tech-stack.md](./tech-stack.md).

## Code structure (developers)

- **New marketing route:**
  [add-marketing-page.md](../runbooks/add-marketing-page.md).
- **Layers and imports:** [ARCHITECTURE.md](../../ARCHITECTURE.md),
  [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md),
  `.dependency-cruiser.cjs`. Optional local mirror:
  `.cursor/rules/architecture.mdc` (gitignored — not on a fresh clone).
- **Copy:** never hardcode Bulgarian in `.tsx`; use `content/`.
- **Docs:** non-`README` Markdown under the repo needs YAML frontmatter (see
  `scripts/validate-frontmatter.ts`).

## Review

Pull request templates and mandatory human review steps are **not** defined in
this repository. Treat a green `pnpm run check` and a focused diff as the
technical bar; agree on reviewer rules with the repo owner.

## Documentation

When you add operational steps, prefer a `kind: runbook` file under
`docs/runbooks/` using [templates/runbook.md](../templates/runbook.md).
