# calculator/

<!-- brief -->

- **Purpose:** Contract tests for pure calculator flow/estimate helpers under
  `src/contracts/calculator/`.
- **Key files:** `fixtures.ts` (shared labels, catalogs, `makeFlow` /
  `makeStairsFlow`, step builders), `estimateFlow*.test.ts`,
  `cleanEmptyQuantities.test.ts`.
- **Incident:** jscpd finalBg clone across cleanEmptyQuantities and stairs
  billing → `makeFlow` / `makeStairsFlow` + `contractEmptyFinal`
  (kb:08cc6ac2-f71d-484c-8483-c5bd1bd4cf73).
- **Incident:** estimateFlow.test.ts self-clone of late priced step →
  `latePricedChoiceStep` in `fixtures.ts`
  (kb:3efe8b28-fad0-437c-a5c6-5233e6e01b62).
- **Trap:** never weaken or delete a test to make a gate pass; fix the product
  code (kb:100b76fe-32ee-4453-81c3-edba50bb5beb).
- **Tests:** `pnpm exec vitest run tests/contracts/calculator/`,
  `pnpm run lint:dup`. Assertion counts vs `HEAD` are guarded by
  `pnpm run check:test-assertion-floor` (kb:100abbc5-d33b-485f-974c-3d6cd0432a43).

<!-- /brief -->
