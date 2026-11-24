# contracts/

- **Purpose:** shared view-model types and pure helpers (no I/O) used by both
  `src/logic` and `src/ui`.
- **Key files:** `calculator/estimateFlow*.ts` (pure estimate engine),
  `site/siteChrome.ts`, `shared/` (multi-route helpers), one folder per page
  slug plus `site/` and `shared/`.
- **Trap:** imports nothing from `logic`, `ui`, `app`, or hooks. UI takes types
  from here, never from `src/logic`.
- **Trap:** one URL → `<slug>/`, every route → `site/`, anything else →
  `shared/`. Create a slug folder only when its first file ships.
- **Trap:** calculator caps are 255 lines per file and 80 per function (ESLint,
  `eslint-size-limits.md`).
- **Incident:** jscpd assertRecord / InquiryFormLabels clones →
  `shared/assertJsonRecord`, `form: InquiryFormLabels`
  (kb:874bef01-9baf-4f7b-8986-8be1b88a1b0d,
  kb:823707ce-6efe-406c-a959-fccd8bf81d05)
- **Tests:** `pnpm run check:contracts-layout`,
  `pnpm exec vitest run tests/contracts`. Coverage floor 75% is
  `pnpm run test:coverage` then `pnpm run check:coverage-floor`.
