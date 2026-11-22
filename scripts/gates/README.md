---
kind: standard
id: scripts-gates
title: "Gate registry and runner"
status: active
created: 2026-11-14
updated: 2026-11-18
owner: agent
---

## Gate registry (`scripts/gates/`)

<!-- brief -->

- **Purpose:** Single source of truth for when quality checks run (tiers,
  profiles, path triggers).
- **Key files:** `registry.ts`, `run.ts`, `frontmatter-files.ts`,
  `resolvePlaywrightBrowsersPath.ts`.
- **Incident:** empty file-scoped eslint/stylelint argv used `--cache` and
  `process.exit(0)` shim → removed; tier 0/1 skip invoke when no files; pre-commit
  refuses dirty trees then runs full `pnpm run check`
  (kb:0235b03c-c6ed-4ea3-b8e5-23c0dd17e0b1)
- **Incident:** agent `PLAYWRIGHT_BROWSERS_PATH` under
  `/tmp/cursor-sandbox-cache` re-downloads Chromium → remap to
  `$HOME/.cache/ms-playwright` when that cache has the installed revision
  (kb:d601850c-ce62-4762-a822-6293412085a2)
- **Incident:** `npx skills` under `.agents/` failed stop-hook tier-1 → skip
  `.agents/` like `.agent/` in hooks + registry + gitignore
  (kb:54af4df1-0021-4458-a445-4cb71d6b1b3b)
- **Tests:** `pnpm exec vitest run tests/gates/gateOrchestrationRegistry.test.ts`
  `pnpm exec vitest run tests/gates/resolvePlaywrightBrowsersPath.test.ts`

<!-- /brief -->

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
| 1    | Agent `stop` / selective           | Changed paths; parallel; all failures reported                                                                                                                                                                                             |
| 2    | pre-commit / pre-push / CI         | Everything on all files, then one build, then e2e on that build                                                                                                                                                                            |

Package scripts: `pnpm run check:commit` → tier 1
(`--git-staged --fallback-all`) for selective / agent use — **not** the Husky
pre-commit command; Husky **pre-commit** sets `GIT_HOOK=pre-commit` and runs
full `pnpm run check` after refusing unstaged/untracked paths; Husky
**pre-push** and CI also run `pnpm run check`; `pnpm run check:light` →
`--profile=light` (legacy light set without frontmatter, full repo, no
build/e2e); `pnpm run check` → tier 2 (pre-commit, pre-push, and CI).
`check:github-protection` is **not** part of tier 2.

## Light profile and frontmatter (GATE-006 / ESC-04 B)

`--profile=light` and `pnpm run check:light` intentionally omit full-repo
`check:frontmatter`. The light profile is `LEGACY_CHECK_LIGHT_IDS` in
`registry.ts` (no `frontmatter` id, no build, no e2e). That is ESC-04 option
(B): keep the full-repo frontmatter sweep out of the legacy light set because
of cost. Record:
[`reports/owner-actions/008-gate-006-frontmatter-light-esc04.md`](../../reports/owner-actions/008-gate-006-frontmatter-light-esc04.md).

Frontmatter still runs outside that profile:

| When             | What runs                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tier 0           | File-scoped `frontmatter-file` (`scripts/gates/frontmatter-files.ts`) on the edited markdown path                                                                               |
| Tier 1, path     | Registry id `frontmatter` when a non-exempt `.md` path matches (`isMarkdownGatePath`). The command is full-repo `pnpm run check:frontmatter` (this id has no file-scoped argv). |
| Tier 1, fallback | The same full-repo `check:frontmatter` when the file list is empty and `--fallback-all` is set (`pnpm run check:commit`)                                                        |
| Tier 2           | Always (`pnpm run check` — Husky pre-commit, pre-push, and CI). `frontmatter` is in `TIER2_EXTRA_IDS`.                                                                          |

Protected Husky / GitHub workflow files must call this runner; ready-to-apply
text lives under `reports/owner-actions/`.

- **Trap:** tier-1 prettier fails on unrelated files after a single content edit
  → `prettier --write` each path from the gate output, then re-run the same
  tier-1 command (kb:7ed59124-e4a2-47f9-bb75-e2d0f07d4b84)
