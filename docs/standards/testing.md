---
kind: standard
id: testing
title: "Testing"
status: active
created: 2026-11-04
updated: 2026-12-08
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - naming.md
---

## Testing

Unit tests run with Vitest under `tests/`. Browser smoke runs with Playwright
under `tests/e2e/` after `pnpm run build` (`pnpm run test:e2e`, chained from
`pnpm run check:ci`).

A test file uses the source name plus `.test.ts` and lives under `tests/`. The
path rule is in `naming.md`.

**Coverage:** `pnpm run test:coverage` enforces line and branch thresholds in
`vitest.config.ts` on `src/contracts/calculator/**`, `src/contracts/pricing/**`,
`src/contracts/handoff/**`, and `src/logic/pricing/**` (see
[gates.md](../reference/gates.md)).

## Rules come from the specs

Test rules for the rebuilt pages are in [SPEC.md](../../SPEC.md) (section 11),
[price-list-spec.md](../reference/price-list-spec.md) and
[contacts-spec.md](../reference/contacts-spec.md). Every test names its rule
with `// spec: <ID>`. The reasons for the gates are in
[ADR-0013](../adrs/ADR-0013-stock-gates-and-few-custom-checks.md) and
[ADR-0014](../adrs/ADR-0014-deviations-need-an-inline-reason.md).

Custom check behaviour is proved in `tests/checks/`. TSDoc rules live in
`tests/check-tsdoc/`.

| Field / artifact    | Role                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHECK_TSDOC_ROOT`  | Optional repo root override for `scripts/check-tsdoc.ts`                                                                                                                                    |
| `CHECK_TSDOC_PATHS` | Optional comma-separated paths to limit TSDoc check scope                                                                                                                                   |
| `.USER/`            | Gitignored owner secrets; excluded from ESLint/jscpd/Prettier/IDE search and doc walks; **agent** Cursor hooks block reads/edits when enabled (`start hooks`) — ship git guard is always on |
