---
kind: runbook
id: 015-gate-doc-001-architecture-mdc
title: "Owner action: copy architecture.mdc gate line (SUPERSEDED)"
status: deprecated
created: 2026-11-15
updated: 2026-11-18
owner: human
---

## Superseded 2026-11-18

Do **not** copy the old quote that said Husky **pre-commit** runs
`pnpm run check:commit` (tier 1). That wording re-poisons clones.

Owner decision **D1**: live `.husky/pre-commit` runs full `pnpm run check`
(tier 2). Local `.cursor/rules/architecture.mdc` "Before you finish" must match
that truth (and ADR-0002 new-route JSON under `content/<slug>/`). Tracked tier
text: [`scripts/gates/README.md`](../../scripts/gates/README.md). Docs pass:
`.agent/tasks/active/052-docs-husky-align.json`.
