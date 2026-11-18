# tests/logic/calculator/

<!-- brief -->

- **Purpose:** Vitest coverage for calculator Logic parsers and loaders
  (`parseFlow`, catalog builders, branch JSON).
- **Key files:** `parseFlow.test.ts`, `fixtures.ts` (`minimalFlowRaw`,
  `manualFlowStep`, `optionsGroup`, `catalogChoiceOption`).
- **Incident:** jscpd 3/50 D5/D6 clones in `parseFlow.test.ts` (manual step +
  exclusive options blocks) → shared fixture builders in `fixtures.ts`
  (kb:a1b2f2aa-67a9-490f-8eb7-0f11908914ff)
- **Tests:** `pnpm exec vitest run tests/logic/calculator`

<!-- /brief -->
