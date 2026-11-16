---
kind: runbook
id: 013-gate-detect-003-knip-and-css
title: "Owner action: knip ignoreIssues closed, CSS safelist open (ESC-DEAD-002)"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: GATE-DETECT-003 / GATE-EVADE-002

Do not edit `knip.jsonc` or `scripts/css-audit/check-unused.mjs` in this pass.
Knip suppressions are already gone. The CSS safelist is still an owner choice.

Sources: gate-integrity report GATE-DETECT-003/004 and GATE-EVADE-002
(2026-11-12); dead-code report ESC-DEAD-002 (2026-11-12). Backlog:
GATE-DETECT-003.

## Knip `ignoreIssues` — already gone

Dead-code axis (2026-11-12): calculator knip suppressions removed;
`tests/gates/toolingConfigContract.test.ts` blocks putting them back.

Live contract (`tests/gates/toolingConfigContract.test.ts`, test "knip has no
issue suppressions"):

- knip config source must not match `ignoreIssues`
- knip config source must match an empty `"ignore"` array

No owner step for knip unless that test fails. If it fails, restore an empty
`ignore` and delete `ignoreIssues` in product config. Do not add a new
suppression to go green.

## CSS safelist — still open (ESC-DEAD-002)

`scripts/css-audit/check-unused.mjs` PurgeCSS `safelist.greedy` is still:

- `/^button/`
- `/^site-nav/`
- `/^theme-menu/`
- `/^calculator-/`

Unused selectors under those prefixes do not fail `pnpm run lint:css-unused`.
The dead-code report left this **unanswered**.

| Option | Meaning                                                                                               | Consequence                                                                                                  |
| ------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| (A)    | Keep the greedy safelist                                                                              | Gate stays green. Dead CSS under those prefixes can ship.                                                    |
| (B)    | Replace with extractors derived from TypeScript unions (phased: calculator classes and buttons first) | Gate can see dead calculator/button CSS. Extractor work and follow-up false positives.                       |
| (C)    | Narrow the safelist and fix occasional false positives by hand                                        | Smaller blind spot. More `lint:css-unused` failures until dynamic `className` strings are listed explicitly. |

**Recommendation (dead-code axis):** **(B) phased for calculator and buttons
only.** `site-nav` and `theme-menu` stay on the safelist until a later pass.

## Exact next steps when you choose

1. (A) — write one line in `scripts/css-audit/README.md` that the four greedy
   patterns are an accepted blind spot. No safelist edit.
2. (B) — owner or a later task: add a content extractor for calculator and
   button class strings, drop `/^calculator-/` and `/^button/` from `greedy`,
   run `pnpm run lint:css-unused`, fix real unused selectors only.
3. (C) — delete or shrink patterns one at a time, fix each `lint:css-unused`
   failure, do not broaden the safelist to silence them.

`knip.jsonc` and the CSS audit script stay unchanged until that choice.
