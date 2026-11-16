# scripts/lint-matrix/

<!-- brief -->

- **Purpose:** Pure helpers for the extension→tool coverage matrix and
  `.tmp/lint-pass-log.md` (no I/O of a stale committed log).
- **Key files:** `coverage.ts`, `write-pass-log.ts`, `collect-reports.ts`.
- **Incident:** Extension-invented “seen” files in collect-reports replaced by
  real tool reports (ESLint/Stylelint JSON, tsc --listFiles, depcruise JSON,
  jscpd aggregate+config, Knip session.getGraph, Prettier getFileInfo); runner
  deletes stale `.tmp/lint-pass-log.md` at start and fails on coverage holes
  (kb:43f7448a-552f-4286-b1f7-380851ac2bfe)
- **Tests:** `pnpm exec vitest run tests/gates/lintCoverageLog.test.ts`

<!-- /brief -->
