---
kind: index
id: testing-and-coverage-report-2026-11-13
title: "Testing and coverage — audit report"
status: active
created: 2026-11-13
updated: 2026-11-13
owner: agent
---

## Testing and coverage — axis report (2026-11-13)

**Status:** Fixes applied in working tree; `pnpm run check:light` verified after
Playwright/e2e adjustments. Full `pnpm run check` (includes build + `test:e2e`)
should be re-run locally before merge.

## 1. Test inventory

| Kind                                |       Count | Location                                               |
| ----------------------------------- | ----------: | ------------------------------------------------------ |
| Gate                                |          19 | `tests/gates/**`                                       |
| Audit                               |          10 | `tests/audit/**`                                       |
| Logic unit                          |         24+ | `tests/logic/**`                                       |
| Contract                            |         18+ | `tests/contracts/**`                                   |
| UI structural                       |           3 | `tests/ui/**`                                          |
| Hook (pure)                         |           1 | `tests/hooks/**`                                       |
| TSDoc Vitest                        |           2 | `tests/check-tsdoc/**` (now in `test:coverage` bucket) |
| Browser E2E                         | 4 scenarios | `tests/e2e/core-smoke.spec.ts`                         |
| Component / RTL / a11y / DOM render |           0 | —                                                      |

**Registry:** 84 Vitest files in `tests/manifest.lock.json` (signed).

## 2. Coverage vs risk

| Surface                            | Headline coverage                         | Automated protection                                |
| ---------------------------------- | ----------------------------------------- | --------------------------------------------------- |
| `src/logic/**`, `src/contracts/**` | 75% floor (enforced)                      | Strong Vitest                                       |
| `src/ui/**`, `src/app/**`          | Excluded from v8 floor                    | Layout gates + **new** route POST tests + E2E smoke |
| Inquiry write path                 | Logic high; route wired                   | **Expanded** inquiry + `inquiryRoutePost` tests     |
| Calculator tamper                  | Bathroom strong; 4-branch recompute smoke | Extended `recomputeEstimate` / inquiry append       |
| Client hooks/forms                 | 0% UI coverage                            | **Open** — Phase E / RTL deferred                   |
| Metadata                           | Content audit                             | **New** `parseSiteMeta` + page loader smoke         |

## 3. Fixes this run (verified by parent)

| ID             | Action                                                                                                        | Status             |
| -------------- | ------------------------------------------------------------------------------------------------------------- | ------------------ |
| TEST-INQ       | Inquiry: `parseInquiryJson`, route `POST`, validation, calculator branches, honeypot contract                 | **Verified**       |
| TEST-CALC      | `recomputeEstimate` interior/exterior + tariffVersion; inquiry rejected-line assert                           | **Verified**       |
| TEST-COV-06/07 | `test:coverage` / `test:contracts` include `tests/check-tsdoc` + `tests/hooks`                                | **Verified**       |
| TEST-E2E       | Playwright + `core-smoke` after `next build`; wired in `pnpm run check`                                       | **Verified** (4/4) |
| TEST-RENDER-09 | `parseSiteMeta`, `criticalPageLoaders`                                                                        | **Verified**       |
| TEST-GATE      | Vitest `check-next-typescript` duplicate removed (runs in `check:light`); `test-results` in `.prettierignore` | **Verified**       |

## 4. Gap matrix (remaining)

| Critical surface                                  | Level needed           | Status                                                                                       |
| ------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------- |
| `useInquiryForm` / calculator wizard UI           | RTL or E2E             | **Open**                                                                                     |
| Inquiry form hydration in production HTML         | E2E                    | **Open** (SSR shell only; client form slot empty until hydration — documented in E2E choice) |
| `deliverInquiryWebhook` failure branches          | Unit + mock fetch      | Depends on webhook implementation                                                            |
| Phase E calculator UI floors                      | CI policy              | **Deferred** (ADR-0001; no threshold lowered)                                                |
| Interior/exterior regression parity with bathroom | Logic regression files | **Partial**                                                                                  |

## 5. Escalations

| Item                       | Options                                                                       | Recommendation                                                       |
| -------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **E2E vs inquiry form**    | (a) SSR-only smoke (current); (b) add hydrated form test + debug client chunk | **(a)** for CI stability until form hydration issue is product-owned |
| **Webhook delivery tests** | Blocked until outbound `fetch` behavior is final                              | Owner confirms delivery contract, then add mock-fetch suite          |
| **Phase E UI coverage**    | Add thresholds vs keep draft standard                                         | Owner sign-off on `docs/standards/testing.md` Phase E before CI      |

## 6. Out of scope observations

- Turbopack warning on `readContentJson` dynamic `join(process.cwd(), …)` during
  build (tracing).
- Concurrent inquiry hardening (`inquiryValidatePayload`,
  `deliverInquiryWebhook`) landed during axis — covered by expanding logic tests
  where present.

## 7. Commands

```bash
pnpm run test:coverage    # Vitest + v8 + floor
pnpm run test:e2e         # requires prior pnpm run build
pnpm run check            # light + build + e2e
pnpm run test:registry:approve  # owner key after test file changes
```
