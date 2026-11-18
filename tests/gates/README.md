# tests/gates/

<!-- brief -->

- **Purpose:** Gate contract tests that freeze architecture path lists and
  related check wiring (not product UI).
- **Key files:** `pathListDrift.test.ts` (PAGE_SLUGS / CONTRACTS_SLUG_DIRS /
  content top dirs / project.config routes);
  `contractsExtraRootDirs.test.ts` (`CONTRACTS_EXTRA_ROOT_DIRS`).
- **Trap:** pathListDrift expected contracts dirs without `shared` after
  `assertJsonRecord` landed under `src/contracts/shared/` → keep locked
  `CONTRACTS_SLUG_DIRS` as `site` + `PAGE_SLUGS`; put `shared` in
  `CONTRACTS_EXTRA_ROOT_DIRS` + new test (kb:4a111876-7756-4df6-aadd-cbf4e0048406)
- **Incident:** coverage-floor 0% on `check-commitlint` /
  `check-json-parse` → add `checkCommitlint.test.ts` +
  `checkJsonParse.test.ts` (kb:b9a94643-d1d3-47b1-9729-655b9d65470f)
- **Incident:** lintConfigContract unknown jscpd key `mode` → allow + lock
  `mode: "strict"` (kb:028e3fc0-2fc2-47e7-b205-fd16f4163191)
- **Incident:** owner removed hash-manifest approve; assertion floor vs HEAD
  replaces `test:registry:*` (kb:100abbc5-d33b-485f-974c-3d6cd0432a43)
- **Incident:** jscpd 3/50 gitInit / frontmatter schema-seed clones across gate
  fixtures → `gitInitTempRepo` + same-file
  `seedRepoWithFrontmatterSchemas` (kb:f6883cb8-2870-44dc-9e9e-a27eab8594d5)
- **Tests:** `pnpm exec vitest run tests/gates`

<!-- /brief -->
