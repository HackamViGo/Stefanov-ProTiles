---
paths:
  - "src/logic/**"
---

# src/logic/ (loaders and parsers, no React)

Start at: `<slug>/loadXPage.ts`. `shared/readContentJson.ts` reads `content/`.
Calculator: `calculator/loadCalculatorBranchPage.ts`. Prices:
`pricing/loadPricingCatalog.ts`.

- Never import from `src/ui`. Return types live in `src/contracts`.
- No Bulgarian string literals; copy belongs in `content/*.json`.
- Parsers throw on a missing or empty required field.
- Every route uses it → `site/`; two or more routes → `shared/`; one route →
  `<slug>/`.
- A failed inquiry delivery must reach the visitor and the log
  (`mapInquiryFormErrorMessage`, `logInquiryServerEvent`).

Check with: `pnpm exec vitest run tests/logic`.
