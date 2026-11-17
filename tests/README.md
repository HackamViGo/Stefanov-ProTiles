# tests/

- **Purpose:** Vitest unit, contract, and audit tests (`*.test.ts`) mirroring
  `src/` paths, plus Playwright e2e in `e2e/` (needs a build).
- **Key files:** `gates/` (layout contracts mirroring repo-root
  `scripts/check-*.ts`), `audit/` (content and CSS audits).
- **Trap:** deleting a `*.test.ts` or lowering its `it(` / `expect(` counts vs
  `HEAD` fails `check:test-assertion-floor` (see `AGENTS.md`)
  (kb:100abbc5-d33b-485f-974c-3d6cd0432a43).
- **Trap:** never weaken or delete a test to make a gate pass; fix the product
  code (kb:100b76fe-32ee-4453-81c3-edba50bb5beb).
- **Trap:** jscpd clone across audit tests on duplicated `markdownHrefPaths` →
  share `tests/audit/markdownHrefPaths.ts`
  (kb:51b54049-dc11-45af-9970-ac439537daa3).
- **Incident:** jscpd calculator contract finalBg / late-step clones →
  helpers in `tests/contracts/calculator/fixtures.ts`
  (kb:08cc6ac2-f71d-484c-8483-c5bd1bd4cf73,
  kb:3efe8b28-fad0-437c-a5c6-5233e6e01b62).
- **Incident:** exterior zigzag image expects swapped vs content → align
  `parseServiceDetailData.test.ts` to `content/services/exterior.json`
  (kb:bbd042b1-e1a7-4d44-a6c9-398e0ee68871)
- **Incident:** Write to package.json landed despite safeguard deny label →
  restore from HEAD + reinstall (kb:9e291ec5-695a-4a86-86e9-2a5babfed24d)
- **Incident:** lint coverage must use fixtures not disk pass log →
  `lintCoverageLog.test.ts` (kb:43f7448a-552f-4286-b1f7-380851ac2bfe)
- **Tests:** `pnpm run test:contracts`, `pnpm exec vitest run tests/<dir>`,
  `pnpm run test:e2e`.
