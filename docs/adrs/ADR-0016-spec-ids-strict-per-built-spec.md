---
kind: decision
id: ADR-0016
title: "spec-ids enforces unmapped rule tests only for built specs"
status: active
created: 2026-12-08
updated: 2026-12-08
owner: human
---

## spec-ids enforces unmapped rule tests only for built specs

`scripts/checks/spec-ids.ts` always fails an unknown `// spec:` ID. The rule
“every spec rule outside the enforcement map must have a test” runs only for
specs listed in `BUILT_SPECS` inside that script.

## Consequences

- While the calculator shell is empty, `BUILT_SPECS` is `[]`, so only unknown IDs
  fail.
- After each page build finishes (price list, contacts, calculator — build
  order step 6), the owner adds that spec key to `BUILT_SPECS` in the same change
  that adds the page tests, with an ADR note when the list changes.
- 2026-12-08: `price-list-spec.md` is built (#78, #85) and added to
  `BUILT_SPECS`; every price-list rule outside the map has a test.
  `contacts-spec.md` waits for step 6 (K4-1..K4-3, C8-13, C8-16 are the
  hand-off rules still without tests).
- Keys match the script map: `SPEC.md`, `price-list-spec.md`, `contacts-spec.md`.
