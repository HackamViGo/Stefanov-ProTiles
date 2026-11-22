---
kind: standard
id: testing
title: "Testing"
status: active
created: 2026-11-04
updated: 2026-11-18
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../decisions/ADR-0005-nonce-csp-dynamic-rendering.md
  - eslint-size-limits.md
  - naming.md
---

## Testing

Unit and audit tests run with Vitest under `tests/`. Browser smoke runs with
Playwright under `tests/e2e/` after `pnpm run build` (`pnpm run test:e2e`, also
chained from `pnpm run check`).

A test file uses the source name plus `.test.ts` and lives under `tests/`. The
path rule is in `naming.md`.

**Phase 7 gate:** `pnpm run test:coverage` then
`tsx scripts/check-coverage-floor.ts` — enforced files in `coverage-policy.json`
(today: `src/logic/**/*.ts`, `src/contracts/**/*.ts`, `scripts/check-*.ts`,
`scripts/content-audit/*.ts` per excludes) must reach **75%** lines each.

## Calculator paths (Phase E — proposed, not in CI)

When enabled, scoped Vitest coverage (`v8`) on:

| Scope                                       | Proposed minimum (lines)          |
| ------------------------------------------- | --------------------------------- |
| `src/ui/hooks/calculator/**/*.ts`           | 70%                               |
| `src/ui/components/organisms/calculator/**` | 60%                               |
| `src/contracts/calculator/**`               | 80% (no regression below current) |
| `src/logic/calculator/**`                   | 70%                               |

**Exclusions (documented in Vitest config when wired):** types-only modules such
as `flow/state/calculatorFlowTypes.ts` and `calculatorWorkspaceBodyTypes.ts`.

**Script (future):** `pnpm run test:coverage:calculator` — fails CI only after
Phase E lands; see
[calculator-shared-stack-optimization-checklist.md](../plan/calculator-shared-stack-optimization-checklist.md).

Policy:
[ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).

## Test assertion floor (no approve)

`pnpm run check:test-assertion-floor` is part of **`check:light`**, of
`pnpm run check:commit` (tier 1), of `pnpm run check:pre-commit` (Husky
**pre-commit**), and of full **`pnpm run check`** (tier 2 — Husky **pre-push**
and CI). For every
`tests/**/*.test.ts` present in `HEAD`, the on-disk file must not have fewer
`it(` or `expect(` calls than `git show HEAD:<path>`. Deleting a HEAD test file
fails the gate. **New test files** (no HEAD blob) are allowed. There is no hash
manifest and no owner approve step.

| Field / artifact    | Role                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHECK_TSDOC_ROOT`  | Optional repo root override for `scripts/check-tsdoc.ts`                                                                                                                                    |
| `CHECK_TSDOC_PATHS` | Optional comma-separated paths to limit TSDoc check scope                                                                                                                                   |
| `.USER/`            | Gitignored owner secrets; excluded from ESLint/jscpd/Prettier/IDE search and doc walks; **agent** Cursor hooks block reads/edits when enabled (`start hooks`) — ship git guard is always on |

## Layout contract gates (`tests/gates/`)

Vitest mirrors placement rules enforced by `scripts/check-*.ts`.
**`check:light`** runs `pnpm run test:coverage`, which includes `tests/gates`,
`tests/contracts`, `tests/logic`, `tests/ui`, `tests/hooks`, and `tests/audit`.

Run layout gates only: `vitest run tests/gates`.  
Full contract bucket: `pnpm run test:contracts`.

## Bypass annotation gate

`scripts/check-bypass-annotations.ts` fails on new `eslint-disable`,
`@ts-ignore`, `@ts-expect-error`, `dependency-cruiser ignore` / `cruise ignore`,
and knip ignore in **`src/`**, **`scripts/`**, and **`tests/`** outside
`scripts/bypass-allowlist.json`. Each allowlist row needs a non-empty `note`;
orphan rows (no matching bypass on that line) fail the gate. Allowlist-only
diffs are **owner-reviewed**.
