---
kind: standard
id: reference-calculator
title: "Calculator (reference)"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Calculator (reference)

Verified against code on 2026-12-17. Source: `src/contracts/calculator/`,
`src/ui/hooks/calculator/`, `content/calculator/*.json`.

## Flow

1. Each branch is one JSON file in `content/calculator/`. It is validated with
   zod and turned into steps.
2. Money is in integer cents. Each line is rounded on its own.
3. Branches: bathroom, interior, exterior, staircase. Step counts: bathroom
   4 gate/25 steps, interior 4/28, staircase 4/16. Exterior has 10 declared
   steps (1 gate, then 3 per path across 3 paths). The hub has 4 categories, all
   `available`.
4. Branch id is `staircase`; the service slug is `stairs` (`persistence.ts:140`).

## Pricing

- 78 rows in `content/site/list-of-prices.json`. The price list and the
  calculator read the same file.
- `shapeSurchargePercent` is parsed for stairs but applied nowhere
  (`catalogSchema.ts:49`).

## Storage

- Keys: `calc:progress:<branch>`, `calc:handoff`, `contact:profile`. Each has a
  30-day TTL.
- A tariff version mismatch silently resets progress.
- `setItem` is not guarded (`persistence.ts:289,295`).

## Handoff

- `buildHandoffPayload` is at `persistence.ts:183`. The service map is at
  `persistence.ts:136`.
- The contact form then opens the visitor's own mail client (ADR-0039). Nothing
  is
  sent by the site.

## Known issues

- The interior `devNote` does not exist in calculator JSON. The only `devNote` is
  in `content/services/interior.json`.
- The hub's resume dialog has no `onDismiss` (`BranchPicker`).
