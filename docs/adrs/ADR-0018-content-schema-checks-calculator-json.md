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
`content/calculator/calculator-page.json` and every built branch JSON with
the contracts parsers (`parseCalculatorPage`, `parseBranchDocument`). For
each branch it fails when an option or a prompt `yesAddsLineOf` names a
catalog code that is missing or not public, or when a quantity option has no
`catalogCode` (SPEC `C11-7`).

## Why

The calculator prices come only from the catalog (`C8-1`). A typo in a
branch JSON code would silently drop a summary line at runtime. The schema
cannot see the catalog, so the cross-file check lives in the gate, next to
the existing price-list checks. Path tokens and coded titles are already
rejected by the strict schema; the gate does not repeat them.

## Consequences

- A new branch JSON (step 5: interior, exterior, staircase) is added to the
  gate's check list in the same change that adds the file.
- The gate stays one script; no new custom check (ADR-0013).
