# contracts/

- **Purpose:** shared view-model types and pure helpers (no I/O) used by both `src/logic` and `src/ui`.
- **Key files:** `calculator/estimateFlow*.ts` (pure estimate engine), `site/siteChrome.ts`, one folder per page slug plus `site/`.
- **Trap:** imports nothing from `logic`, `ui`, `app`, or hooks. UI takes types from here, never from `src/logic`.
- **Trap:** one URL → `<slug>/`, every route → `site/`, anything else → `shared/`. Create a slug folder only when its first file ships.
- **Trap:** calculator caps are 255 lines per file and 80 per function (ESLint, ADR-0001).
- **Tests:** `pnpm run check:contracts-layout`, `pnpm exec vitest run tests/contracts`. Coverage floor 75% is `pnpm run test:coverage` then `pnpm run check:coverage-floor`.
