---
kind: decision
id: ADR-0001
title: "Calculator shared stack and folder-scoped size limits"
status: deprecated
created: 2026-11-08
updated: 2026-11-15
owner: human
related:
  - ../../ARCHITECTURE.md
  - ../../TREE.md
  - ../standards/decisions.md
  - ../standards/eslint-size-limits.md
  - ../standards/testing.md
  - ../plan/calculator-shared-stack-optimization-plan.md
  - ../plan/calculator-shared-stack-optimization-checklist.md
---

DEPRECATED - DO NOT USE AS A SOURCE OF TRUTH. Current rules: ARCHITECTURE.md.

## Calculator shared stack and folder-scoped size limits

## Context

Four calculator branches (`bathroom`, `interior`, `exterior`, `staircase`) share
**one** client wizard: the same hooks, molecules, and organism under
`src/ui/hooks/calculator/`, `src/ui/components/**/calculator/`, plus shared
Logic in `src/logic/calculator/` and rules in `src/contracts/calculator/`.
Branch differences live in `content/calculator/*.json`, not in per-branch
TypeScript trees.

An ESLint line-count audit (2026-11-08) showed that raising generic molecule
limits alone would **not** remove files; several hook and UI files were split
only as thin facades. The team rejected informal “+49 files from limit relax”
and god files that sit on lint margins.

**Execution status (2026-11-09):** Phases A–C of
`docs/plan/calculator-shared-stack-optimization-plan.md` are implemented on
`main` (ESLint calculator globs, hook consolidation, `CalculatorOptionCard`).
Bathroom flow tests are the regression bar. Interior, exterior, and staircase
JSON exist but lack bathroom-level regression suites until content sign-off.
Per-file coverage CI (Phase E) is documented but **not** gated yet.

## Decision

1. **Data-first branches** — Complete flows by editing
   `content/calculator/{branch}.json` and tests. Add TS under `src/logic/`,
   `src/contracts/`, or `src/ui/` **only** for a new option **kind** or estimate
   rule, never a duplicate wizard per branch.
2. **Folder-scoped ESLint caps** — Calculator paths get higher `max-lines` and
   targeted `max-lines-per-function` in `eslint.config.mjs` (listed in
   `docs/standards/eslint-size-limits.md`). Non-calculator molecules/organisms
   stay at 100/160.
3. **Selective consolidation** — Merge facades and duplicate UI (e.g. choice vs
   toggle cards); **do not** merge `parseFlow*` or `estimateFlow*` modules for
   lint alone (SRP + tests).
4. **Coverage (future)** — When Phase E ships, per-path minimum line coverage
   applies per `docs/standards/testing.md` (proposed thresholds in the
   optimization plan §6).
5. **Calculator TSX functions** — `max-lines-per-function` on calculator `.tsx`
   is **130**, not the global 60/80 TS rule, so cohesive step/organism bodies
   are not forced into arbitrary splits.

Cap derivation: default **p95 + 10** ESLint lines (`skipBlankLines` /
`skipComments`); use **max + 10** when `max − p95 > 15`, when p95 equals max, or
when the folder has a single file.

## Consequences

- **Glob order** in `eslint.config.mjs` matters: calculator `size()` rules must
  appear **after** generic molecule/organism `size()` so overrides win in flat
  config.
- **Living numbers** live in `eslint-size-limits.md`; numeric tweaks do not
  require a new ADR unless policy changes (e.g. calculator caps on
  non-calculator paths).
- **Agents and humans** use `src/ui/hooks/calculator/README.md`, this ADR, and
  the local snapshot `docs/plan/archive/calculator-completion.md` (gitignored)
  for historical context; active optimization items stay in
  `docs/plan/calculator-shared-stack-optimization-checklist.md`.
- **No barrels** (`index.ts`) and no `src/ui/components/interior/` (or other
  branch) calculator folders.
