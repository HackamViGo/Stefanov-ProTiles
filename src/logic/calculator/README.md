# logic/calculator/

- **Purpose:** turn `content/calculator/*.json` flow definitions into the
  calculator catalog and flow view model; recompute estimates for inquiries.
- **Key files:** `loadCalculatorPage.ts` (entry), `parseFlow.ts` (flow JSON),
  `buildFlowViewModel.ts`, `loadBranchEstimateContext.ts` (shared branch load),
  `recomputeEstimate.ts`. The estimate math itself is in
  `src/contracts/calculator/estimateFlow*.ts`.
- **Estimate labels:** `estimateFlowPriceLabels.ts` formats line-total
  `priceLabelBg` and quantity notes (`noteBg`) with optional unit price via
  `pricing-display-labels.json` → `quantityTimesSeparator`.
- **Trap:** all branches share this code. Branch differences live in JSON, never
  in per-branch folders.
- **Trap:** ESLint size caps: see
  [eslint-size-limits.md](../../../docs/standards/eslint-size-limits.md);
  split by domain instead of raising caps.
- **Tests:**
  `pnpm exec vitest run tests/logic/calculator tests/contracts/calculator`.
