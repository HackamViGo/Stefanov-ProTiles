# scripts/bypass-scan/

<!-- brief -->

- **Purpose:** Extended bypass/`skippedPaths` validation ready for gate wiring
  (product paths forbidden in `skippedPaths`; `git ls-files` input).
- **Key files:** `skippedPaths.ts` (wired from `check-bypass-annotations.ts`).
- **Incident:** allowlist lacked `skippedPaths` rules and scanner missed css/md
  directives → extended scanner + live `skippedPaths:[]`
  (kb:d32964cb-af71-4d70-b331-8c3b2bb759dc)
- **Tests:** `pnpm exec vitest run tests/gates/skippedPathsContract.test.ts`

<!-- /brief -->
