---
kind: standard
id: gate-orchestration-report-2026-11-14
title: "Gate orchestration report"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: agent
---

## Gate orchestration report (2026-11-14)

## Verdict

One registry (`scripts/gates/registry.ts`) and one runner (`scripts/gates/run.ts`) now define when checks run. `pnpm run check:light` / `pnpm run check` call the runner. Agent tier 0/1 hooks call the same runner. Husky and GitHub Actions need **owner** apply of ready-to-apply files under `reports/owner-actions/`. New Vitest gate test awaits **owner** `test:registry:approve`.

## Decisions (logged)

| ID     | Decision                                                                                                                                                                                                       |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DEC-01 | `rm -rf .next` only in `build` (tier 2). Removed from former `check:light` inline chain. Docs: `docs/standards/typescript.md`.                                                                                 |
| DEC-02 | `check:light` = `--profile=light` (full legacy light set via registry) until Husky is updated to `--tier=1 --git-staged`. Avoids weakening pre-commit before owner action.                                     |
| DEC-03 | `check` = `--tier=2` (light members + frontmatter + audits + build + e2e).                                                                                                                                     |
| DEC-04 | Tier 1 runs `check:next-typescript` only when `src/app/**` or a `"use client"` file is in the changed set; tier 2 always runs full scan (~94 s). File-args inside the protected script = owner optional (004). |
| DEC-05 | Agent stop runs tier 1 in one runner process (parallel checks, all failures reported). Message names failing check ids — does not tell the agent to run full `pnpm run check`.                                 |
| DEC-06 | Dead `src/theme/` rule replaced with `src/ui/CSS/` / `.css` → `audit:design-tokens`.                                                                                                                           |
| DEC-07 | Frontmatter at agent stop/tier 0 uses file-scoped `frontmatter-files.ts` / full `check:frontmatter` at tier 1–2 — not staged-only git.                                                                         |
| DEC-08 | Thin aliases only: `lint`→`lint:eslint`, `typecheck`→`lint:types`, `arch`→`cruise`, `lint:gate`→`check:light`, `check:full`→`check`.                                                                           |
| DEC-09 | Agent hook **runtime** still under gitignored `.cursor/hooks/`; tracked ship/safeguard stay in `scripts/cursor-hooks/`. Full agent-suite tracking = escalation (HOOK-01).                                      |

## Registry (summary)

Source: `scripts/gates/registry.ts`.

| Tier  | Entry                                    | Scope                                                                                                 |
| ----- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 0     | `postToolUse` (`agent-track-edits.mjs`)  | File: prettier --write, eslint --cache, stylelint --cache, JSON.parse, frontmatter-files, vitest file |
| 1     | Agent stop / (owner) pre-commit          | Changed paths, parallel; next-typescript on trigger                                                   |
| 2     | (owner) pre-push / CI / `pnpm run check` | All checks + build + e2e                                                                              |
| light | `pnpm run check:light`                   | Legacy `check:light` member ids, full repo, no build/e2e                                              |

## Before / after matrix (wiring)

| Check family                           | Agent stop (before → after)      | pre-commit                           | pre-push                                   | CI                          |
| -------------------------------------- | -------------------------------- | ------------------------------------ | ------------------------------------------ | --------------------------- | ---------------------------- |
| ESLint / Prettier / types / layout / … | narrow map → **tier 1 registry** | `check:light` → owner: tier 1 staged | `check:light`+fm+build → owner: **tier 2** | `check` → owner: **tier 2** |
| Frontmatter                            | staged (broken) → **file/full**  | staged helper                        | full                                       | **none → tier 2**           |
| audit:localize / design-tokens         | path / dead theme → **registry** | no                                   | no                                         | **no → tier 2**             |
| next-typescript                        | no                               | always in light                      | always in light                            | always                      | tier1 trigger / tier2 always |

## Measured timings (Phase 0, `LC_ALL=C`, warm then cold)

Method: two timed runs per command after one warm-up; `TIMEFORMAT=%R`.

| Check                          | Warm (s)    | Cold (s)               |
| ------------------------------ | ----------- | ---------------------- |
| eslint                         | 11.3        | 11.8                   |
| prettier --check               | 4.4         | 4.8                    |
| stylelint                      | 0.9         | 0.9                    |
| tsc                            | 1.7         | 3.5                    |
| check:next-typescript          | 92.8 / 95.7 | (no cold delta useful) |
| knip                           | 1.0         | 1.0                    |
| jscpd                          | 0.12        | 0.13                   |
| depcruise                      | 0.90        | 0.91                   |
| check:tsdoc                    | 1.2         | 1.1                    |
| frontmatter                    | 0.31        | 0.32                   |
| vitest contracts               | 6.9         | 6.5                    |
| layout checks (each)           | ~0.23       | ~0.23                  |
| audit:localize / design-tokens | ~0.4 / ~0.3 | same                   |

**After (new runner):** `pnpm run check:light` (`--profile=light`) wall ~109 s on this machine (parallel groups; still dominated by next-typescript ~94 s + vitest). Tier 0 single-file eslint+prettier ~2–3 s. Tier 1 path-scoped skips next-typescript when unused (saves ~94 s).

**next-typescript subset (audit NTS):** filtering diagnostics to 42 client-boundary files ~19 s after ~1.4 s bind — program still full; optional owner CLI.

## Phase 4 evidence

Recorded in `reports/phase4-evidence.txt`:

| Case                            | Tier | Caught?                                                                       |
| ------------------------------- | ---- | ----------------------------------------------------------------------------- |
| `any` + unused in `.ts`         | 0    | yes (`eslint`)                                                                |
| invalid frontmatter `kind`      | 0    | yes (`frontmatter-file`)                                                      |
| missing `src/app/home/page.tsx` | 1    | yes (`app-routes`; also reported `tsc`/`eslint` together — no break-on-first) |
| CSS `colour` unknown property   | 0    | yes (`stylelint`)                                                             |
| Unformatted `.ts`               | 0    | prettier `--check` fails; tier 0 `--write` fixes                              |

## Package.json de-dupe

- Canonical scripts only; aliases are `pnpm run <canonical>`.
- `check:light` / `check` are runner compositions (no inlined eslint/tsc/knip strings).
- Single `rm -rf .next` in `build`.

## Escalations (owner must act)

1. **`reports/owner-actions/001-husky-pre-commit.md`** — replace `.husky/pre-commit`.
2. **`reports/owner-actions/002-husky-pre-push.md`** — replace `.husky/pre-push` with tier 2.
3. **`reports/owner-actions/003-github-quality-gate.md`** — single CI tier 2 step.
4. **`reports/owner-actions/005-test-registry-approve.md`** — approve `tests/gates/gateOrchestrationRegistry.test.ts`.
5. **Optional:** `004-check-next-typescript-file-args.md` for faster tier-1 subset.
6. **HOOK-01 (optional):** track full agent hook suite under `scripts/cursor-hooks/` so fresh clones get stop/tier0 (today only ship+safeguard install).

Until 1–4 are done: `pnpm run check:light` fails on **unregistered test** (expected). Ship guard / secrets guard / owner toggle untouched.

## Out of scope observations

- Frontmatter validator still does not read `docs/schemas/*.yaml` as the sole source (unchanged).
- No new product tests (calculator, inquiry, axe, route sweep).
- Protected-path list not widened; ship-guard regexes untouched.
- GitHub rulesets / Vercel settings / leaked `next start` processes untouched.

## Status

| Item                                         | State                                    |
| -------------------------------------------- | ---------------------------------------- |
| Registry + runner                            | Done                                     |
| package.json de-dupe                         | Done                                     |
| Agent tier 0/1 hooks (local `.cursor/hooks`) | Done                                     |
| Phase 4 deliberate errors                    | Done (evidence file)                     |
| Regression Vitest                            | Written; **blocked** on registry approve |
| Husky / CI                                   | **Owner actions** only                   |
| Nothing staged/committed/pushed              | Confirmed intent                         |
