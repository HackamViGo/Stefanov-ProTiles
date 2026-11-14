---
kind: index
id: typescript-strictness-and-type-safety-report-2026-11-12
title: "TypeScript strictness and type safety — axis report"
status: active
created: 2026-11-12
updated: 2026-11-12
owner: agent
---

## TypeScript strictness and type safety — 2026-11-12

## Executive summary

Eight parallel audit slices found **no sanctioned type bypasses** (`any`, `@ts-*`, non-null `!` in product code) and a **sound three-layer gate** (`eslint` typed rules → `tsc` → Next plugin `71001–71011`). The main debt was **blind JSON casts** at Data and trust boundaries (pricing catalog, home/chrome copy, inquiry `FlowAnswers`, API response parsing).

This run **implemented** parsers and guards for the critical boundaries, documented compiler policy, and extended tests. `pnpm run check` passes (verified parent).

## Escalations

| ID              | Item                                    | Options                                                                      | Recommendation                                                   | Status                                                           |
| --------------- | --------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| ESC-03 / INQ-02 | Invalid calculator answers on inquiry   | (A) Reject inquiry 400; (B) Accept inquiry, skip calculator append (current) | **(B)** — product treats calculator block as optional enrichment | **Decided B** (no behaviour change beyond validation inside try) |
| INQ-01          | Webhook URL configured but no HTTP POST | Ship outbound delivery vs leave gate-only                                    | Out of axis (HYGIENE-002); **no change**                         | **Deferred** (out of scope)                                      |
| COMP-07         | Untyped `.mjs` gate configs             | Migrate to `.ts` vs document exceptions                                      | Document exceptions unless owner wants migration                 | **Open (low)**                                                   |
| RSC-001–003     | Contract aliases bypass TS71007         | New serializable-type lint vs CI `check` on Vercel                           | Track under gate-integrity / CI axis                             | **Open**                                                         |

## 1. Compiler configuration & parity (COMP)

| Point                                | Status       | Notes                                                             |
| ------------------------------------ | ------------ | ----------------------------------------------------------------- |
| 1.1 Strict flags documented          | **Verified** | `docs/standards/typescript.md`; link from `tech-stack.md`         |
| 1.2 `include` covers product TS      | **Verified** | `src`, `scripts`, `tests`, `*.config.ts`, generated `.next/types` |
| 1.3 Gate parity test                 | **Verified** | `toolingConfigContract.test.ts` asserts tsconfig include roots    |
| 1.4 Troubleshooting drift (COMP-13)  | **Open**     | Runbook still mentions missing route types; low priority doc fix  |
| 1.5 Untyped `.mjs` configs (COMP-07) | **Open**     | See escalation                                                    |

## 2. Type escapes (ESC)

| ID                  | Status             | Action                                                                                    |
| ------------------- | ------------------ | ----------------------------------------------------------------------------------------- |
| ESC-01 / CONTENT-01 | **Verified fixed** | `parsePricingCatalog` + `loadPricingCatalog`                                              |
| ESC-02 / CONTENT-02 | **Verified fixed** | Field parsers in `parseHomeData.ts`                                                       |
| ESC-03 / CALC-02    | **Verified fixed** | `parseFlowAnswers` at inquiry + handoff                                                   |
| ESC-04 / CONTENT-04 | **Verified fixed** | `tableHeaders` validated in `loadPriceListPage.ts`                                        |
| ESC-05 / CONTENT-03 | **Verified fixed** | `parseNavigation.ts`                                                                      |
| ESC-06 / CONTENT-12 | **Verified fixed** | `buildFlowViewModel` uses `CalculatorCatalogItem`                                         |
| ESC-07              | **Verified fixed** | `parseInquiryApiResponse` + hook                                                          |
| ESC-08              | **Verified fixed** | Section typed at parse; throw in `listPublicCatalogBySection`                             |
| ESC-09–19           | **Accepted**       | Post-assert `as string` in flow copy / `{} as Record` init patterns — low risk, no change |
| ESC-20              | **N/A**            | Allowlisted eslint only                                                                   |

## 3. Content-to-type boundary (CONTENT)

| ID                    | Status                      |
| --------------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| CONTENT-01–06, 09, 12 | **Verified fixed** (see §2) |
| CONTENT-07            | **Open**                    | Marketing types remain logic-local; move to `contracts/` is a larger ADR-aligned refactor |
| CONTENT-08            | **Open**                    | Duplicate assert helpers — tech debt                                                      |
| CONTENT-10            | **Open**                    | `parseSiteMeta` extra keys in runtime object                                              |
| CONTENT-11            | **Open**                    | `readContentJson` path prefix not enforced                                                |

## 4. Inquiry path (INQ)

| ID                     | Status             |
| ---------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| INQ-02, INQ-03, INQ-08 | **Verified fixed** |
| INQ-04–06, INQ-09–10   | **Partial**        | Server rules (email format, serviceCategory) and hook e2e still thin; not regressions |
| INQ-01, INQ-07         | **Deferred**       | Webhook delivery / honeypot behaviour unchanged                                       |

## 5. Server/client props (RSC)

| ID                     | Status            |
| ---------------------- | ----------------- | -------------------------------------------------- |
| RSC violations in tree | **Verified none** | `check:next-typescript` OK                         |
| RSC-001–003 gaps       | **Open**          | Documented; contract-alias pattern outside TS71007 |

## 6. Calculator domain (CALC)

| ID                                  | Status             |
| ----------------------------------- | ------------------ | --------------------------------------------------------------------------- |
| CALC-02, CALC-08, CALC-12 (partial) | **Verified fixed** | `parseFlowAnswers`, `branchIds.ts`, finite quantity checks in parser        |
| CALC-03, CALC-04, CALC-09–11        | **Open**           | Normalization parity, visibility in caps, tamper policy, estimate hardening |
| CALC-05–07                          | **Open**           | Exhaustive switches / discriminated options — quality, not blocking         |

## 7. Environment (ENV)

| ID                           | Status       |
| ---------------------------- | ------------ | ------------------------------------------------------- |
| ENV-01–04, ENV-06, ENV-08–10 | **Verified** | No code change required                                 |
| ENV-05, ENV-07               | **Open**     | Copy vs empty contact env; no `readPublicContact` tests |

## 8. Strict-flag friction (FLAG)

| ID                                    | Status             |
| ------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| FLAG-02, FLAG-03, FLAG-06, FLAG-01/07 | **Verified fixed** | See parsers above                                                 |
| FLAG-05, FLAG-08                      | **Open**           | Shared read helpers / reduce duplicate `assertRecord`             |
| FLAG-10                               | **Partial**        | Some tests still `as PricingCatalog`; production path uses loader |

## Regression protection added

| Guard                       | Location                                              |
| --------------------------- | ----------------------------------------------------- |
| Pricing catalog parse tests | `tests/logic/shared/parsePricingCatalog.test.ts`      |
| FlowAnswers parse tests     | `tests/contracts/calculator/parseFlowAnswers.test.ts` |
| Inquiry API response parse  | `tests/contracts/contacts/inquiryApiResponse.test.ts` |
| `requiredGroups` validation | `tests/logic/calculator/parseFlowStepFields.test.ts`  |
| tsconfig include contract   | `tests/gates/toolingConfigContract.test.ts`           |
| Policy doc                  | `docs/standards/typescript.md`                        |

## Verification

- **Parent inspection:** All items marked **Verified fixed** were read in the working tree after implementation.
- **Gate:** `pnpm run check` exit 0 at end of run (lint, tsc, Next plugin, tests, coverage floor, tsdoc, build).

## Out of scope observations

- Inquiry webhook HTTP delivery (INQ-01 / HYGIENE-002).
- Vercel build without full `check:light` (GATE-002).
- RSC deep serializability lint for contract aliases.
