---
kind: decision
id: ADR-0018
title: "content-schema validates the calculator JSON against the public catalog"
status: active
created: 2026-12-08
updated: 2026-12-08
owner: human
---

## content-schema validates the calculator JSON against the public catalog

`scripts/checks/content-schema.ts` (in `check:commit`) now also parses
`content/calculator/calculator-page.json` and the four branch JSON files
(bathroom, interior, exterior, staircase; `BRANCH_RELS`) with
the contracts parsers (`parseCalculatorPage`, `parseBranchDocument`). For
each branch it fails when an option or a prompt `yesAddsLineOf` names a
catalog code that is missing or not public, or when a quantity option has
neither a `catalogCode` nor a `measureId` (SPEC `C11-7`). A measure-only
quantity option (for example stair tread count and width) only feeds later
`quantityFrom` rows (`C4.1-4`, `C8-8`).

## Why

The calculator prices come only from the catalog (`C8-1`). A typo in a
branch JSON code would silently drop a summary line at runtime. The schema
cannot see the catalog, so the cross-file check lives in the gate, next to
the existing price-list checks. Path tokens and coded titles are already
rejected by the strict schema; the gate does not repeat them.

## Consequences

- 2026-12-08 (step 5, #94): interior, exterior and staircase joined the list
  in the same change that added their JSON; measure-only quantity options
  are allowed.
- The gate stays one script; no new custom check (ADR-0013).
