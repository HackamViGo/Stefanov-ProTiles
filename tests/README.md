# tests/

- **Purpose:** Vitest unit, contract, and audit tests (`*.test.ts`) mirroring `src/` paths, plus Playwright e2e in `e2e/` (needs a build).
- **Key files:** `gates/` (layout contracts mirroring repo-root `scripts/check-*.ts`), `audit/` (content and CSS audits), `manifest.lock.json` and `manifest.lock.json.sig` (test registry).
- **Trap:** adding, changing, or deleting a `*.test.ts` fails `test:registry:check` until the owner-approved registry flow runs. Never hand-edit the manifest or `.sig` (see `AGENTS.md`).
- **Trap:** never weaken or delete a test to make a gate pass; fix the product code.
- **Tests:** `pnpm run test:contracts`, `pnpm exec vitest run tests/<dir>`, `pnpm run test:e2e`.
