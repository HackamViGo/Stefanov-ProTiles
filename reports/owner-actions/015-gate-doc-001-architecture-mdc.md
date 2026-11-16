---
kind: runbook
id: 015-gate-doc-001-architecture-mdc
title: "Owner action: copy current architecture.mdc gate line to stale machines"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: GATE-DOC-001

Local `.cursor/rules/architecture.mdc` on this machine is already correct. Do
not edit it for this item. The file is gitignored (`.cursor/`), so other clones
can still show the old gate sentence. Copy the line below onto those machines.

Backlog GATE-DOC-001 expected the old wording (`check:light` then build, old
Husky). That wording is not on this machine's line 78 (checked 2026-11-15).

## Quote — `.cursor/rules/architecture.mdc` line 78

```text
Run `pnpm run check` before finishing work (full gate: all checks, one clean production build, e2e). See [`scripts/gates/README.md`](../../scripts/gates/README.md) for tiers and profiles — do not treat a stale checklist as the gate. Husky: **pre-commit** runs `pnpm run check:commit` (tier 1, staged paths); **pre-push** runs `pnpm run check` (tier 2). ESLint and other strict tools must pass with **zero warnings**; fix root causes — do not silence rules.
```

The "Before you finish" section is lines 76–79. Line 79 is the new-route
sentence and is unchanged.

## Exact next steps

1. On each other machine, open `.cursor/rules/architecture.mdc`.
2. If "Before you finish" still says `check:light` or the old Husky scripts,
   replace that paragraph with the quote above.
3. If line 78 already matches the quote, leave the file alone.
4. Do not commit `.cursor/`. Tracked tier text lives in
   `scripts/gates/README.md`.
