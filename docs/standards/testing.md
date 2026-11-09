---
kind: standard
id: testing
title: "Testing"
status: draft
created: 2026-11-04
updated: 2026-11-09
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - eslint-size-limits.md
  - naming.md
---

# Testing

Unit and audit tests run with Vitest under `tests/`. Browser end-to-end tests are not wired yet; add them when a route needs regression coverage beyond the audit gates.

A test file uses the source name plus `.test.ts` and lives under `tests/`. The path rule is in `naming.md`.

No global coverage gate is set.

## Calculator paths (Phase E — proposed, not in CI)

When enabled, scoped Vitest coverage (`v8`) on:

| Scope                                    | Proposed minimum (lines)          |
| ---------------------------------------- | --------------------------------- |
| `src/hooks/calculator/**/*.ts`           | 70%                               |
| `src/components/organisms/calculator/**` | 60%                               |
| `src/contracts/calculator/**`            | 80% (no regression below current) |
| `src/site/calculator/**`                 | 70%                               |

**Exclusions (documented in Vitest config when wired):** types-only modules such as `flow/state/calculatorFlowTypes.ts` and `calculatorWorkspaceBodyTypes.ts`.

**Script (future):** `pnpm run test:coverage:calculator` — fails CI only after Phase E lands; see [calculator-shared-stack-optimization-checklist.md](../plan/calculator-shared-stack-optimization-checklist.md).

Policy: [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).
