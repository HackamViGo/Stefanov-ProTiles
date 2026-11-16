# Architecture gate shared lists

<!-- brief -->

- **Purpose:** Canonical route slugs and related path sets used by multiple
  `scripts/check-*.ts` files and drift tests under `tests/gates/`.
- **Key files:** `pageSlugs.ts` (`PAGE_SLUGS`, `CONTRACTS_SLUG_DIRS` =
  `site` + every marketing slug; `CONTRACTS_EXTRA_ROOT_DIRS` = `shared`).
- **Trap:** pathListDrift expected contracts dirs without `shared` after
  `assertJsonRecord` landed under `src/contracts/shared/` → keep locked
  `CONTRACTS_SLUG_DIRS` as `site` + `PAGE_SLUGS`, allow `shared` via
  `CONTRACTS_EXTRA_ROOT_DIRS` in `check-contracts-layout`, assert both in
  `tests/gates/contractsExtraRootDirs.test.ts` (avoids locked-test hash
  drift / approve cycle) (kb:4a111876-7756-4df6-aadd-cbf4e0048406)
- **Tests:** `pnpm exec vitest run tests/gates/pathListDrift.test.ts
tests/gates/contractsExtraRootDirs.test.ts`

<!-- /brief -->

Import from here instead of duplicating slug arrays in each checker.
