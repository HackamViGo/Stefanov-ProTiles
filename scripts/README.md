# Scripts

Kept checks (see [gates.md](../docs/reference/gates.md)):

- `validate-frontmatter.ts` — doc frontmatter (`lint:frontmatter`)
- `secrets-scan/` — secret patterns (`lint:secrets`)
- `editorconfig-check/` — EditorConfig (`lint:editorconfig`)
- `check-tsdoc.ts` — TSDoc registry (`lint:tsdoc`)
- `checks/spec-ids.ts`, `checks/contracts-ceiling.ts`, `checks/gate-adr.ts`
- `reports/size-report.ts` — `report:size` (informational)
- `stop-dev.mjs` — `pnpm run stop` (kills stray Next/pnpm dev PIDs for this
  repo; not a gate tier)
- `cli/runCheckCli.ts` — CLI helper for the kept scripts above
- `frontmatter/` — schema helpers for validate-frontmatter
