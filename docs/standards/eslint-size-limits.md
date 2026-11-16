---
kind: standard
id: eslint-size-limits
title: "ESLint file and function size limits"
status: active
created: 2026-11-09
updated: 2026-11-10
owner: human
applies_to:
  - eslint.config.mjs
  - src/**
related:
  - ../../ARCHITECTURE.md
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../plan/calculator-shared-stack-optimization-checklist.md
  - ../plan/calculator-shared-stack-optimization-plan.md
  - ../plan/projects-three-layer-gallery.md
  - decisions.md
  - testing.md
---

## ESLint file and function size limits

Enforced in `eslint.config.mjs`. Line counts use ESLint options
`skipBlankLines: true` and `skipComments: true` unless noted.

## Global defaults (architecture block)

| Glob                                                                       | `max-lines` (file)                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `src/ui/components/atoms/**`                                               | 60                                                           |
| `src/ui/components/molecules/**` (non-calculator paths match generic glob) | 100                                                          |
| `src/ui/components/organisms/**` (non-calculator)                          | 160                                                          |
| `src/ui/components/templates/**`                                           | 80                                                           |
| `src/**` (catch-all in typed block)                                        | 300 file; 60 per function (`.ts`); 150 per function (`.tsx`) |

### Global complexity and nesting (`src/**`, typed block)

| Rule                   | Limit                                              |
| ---------------------- | -------------------------------------------------- |
| `complexity`           | 12 (`src/**`); **10** under `src/ui/components/**` |
| `max-depth`            | 3                                                  |
| `max-params`           | 4                                                  |
| `max-nested-callbacks` | 3 (tests: 4 under `tests/**`)                      |

Calculator paths below are **additional** overrides; they do not relax limits
outside their globs.

## Projects gallery stack

| Glob                       | `max-lines` (file) | `max-lines-per-function` |
| -------------------------- | ------------------ | ------------------------ |
| `src/ui/hooks/projects/**` | 200                | 85 (`.ts` only)          |

Related plan:
[projects-three-layer-gallery.md](../plan/projects-three-layer-gallery.md).

## Calculator stack overrides

| Glob                                        | `max-lines` (file) | `max-lines-per-function` |
| ------------------------------------------- | ------------------ | ------------------------ |
| `src/ui/hooks/calculator/**`                | 200                | 75 (`.ts` only)          |
| `src/ui/components/molecules/calculator/**` | 200                | 130 (`.tsx`)             |
| `src/ui/components/organisms/calculator/**` | 130                | 130 (`.tsx`)             |
| `src/logic/calculator/**`                   | 200                | 70                       |
| `src/contracts/calculator/**`               | 255                | 80                       |

Policy authority:
[ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).

## Auditing and changing caps

1. Measure per-file ESLint line counts for the folder (same options as
   production config).
2. Compute p95 and max; apply
   [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
   derivation (p95 + 10 vs max + 10).
3. Update this table and `eslint.config.mjs` together; run
   `pnpm run check:light`.
4. Re-audit when file count or p95 shifts by more than 15%.

**Do not** raise global molecule/organism caps to fit a single outlier file
(YAGNI). Widen only the folder glob that owns the outlier.
