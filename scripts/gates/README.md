---
kind: standard
id: scripts-gates
title: "Gate registry and runner"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: agent
---

## Gate registry (`scripts/gates/`)

Single source of truth for when quality checks run.

| File                   | Role                                                                     |
| ---------------------- | ------------------------------------------------------------------------ |
| `registry.ts`          | Check definitions: id, command, file support, path triggers, tiers, cost |
| `run.ts`               | Runner (`node:child_process` + `Promise.all` only)                       |
| `frontmatter-files.ts` | File-scoped frontmatter via exported `validateFrontmatterText`           |

## Commands

```bash
pnpm exec tsx scripts/gates/run.ts --tier=0 --files=src/foo.ts
pnpm exec tsx scripts/gates/run.ts --tier=1 --git-staged
pnpm exec tsx scripts/gates/run.ts --tier=1 --files=a.ts,b.md --fallback-all
pnpm exec tsx scripts/gates/run.ts --tier=2
```

| Tier | When                               | Scope                                                                                                                                                                                                                                      |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | Cursor `postToolUse` after an edit | One file, cheap (≤ ~3 s target). Prettier is `--check` only (never `--write`); the agent must run `pnpm exec prettier --write <file>` or fix by hand. `markdownlint` runs on `.md` including `README.md` (frontmatter still skips README). |
| 1    | Agent `stop` / pre-commit          | Changed paths; parallel; all failures reported                                                                                                                                                                                             |
| 2    | pre-push / CI                      | Everything on all files, then one build, then e2e on that build                                                                                                                                                                            |

Package scripts: `pnpm run check:commit` → tier 1 (`--git-staged --fallback-all`, used by Husky pre-commit); `pnpm run check:light` → `--profile=light` (legacy light set, full repo, no build/e2e); `pnpm run check` → tier 2 (pre-push and CI).

Protected Husky / GitHub workflow files must call this runner; ready-to-apply text lives under `reports/owner-actions/`.
