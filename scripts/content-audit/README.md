# Content audit

Detect-only checks for content architecture and page loader smoke. **Never
rewrites content or UI.**

## What lives here

| File                         | Role                                                                  |
| ---------------------------- | --------------------------------------------------------------------- |
| `scanContentArchitecture.ts` | UI / Logic / Data layer violations for page-scoped content            |
| `formatFindings.ts`          | Pretty-print findings by route scope                                  |
| `smokeSiteLoaders.ts`        | Loads every page + chrome view-model from `content/`                  |
| `routeScope.ts`              | Maps file paths → page scopes                                         |
| `listFiles.ts`               | Recursive file listing helper                                         |
| `types.ts`                   | Shared finding types for this audit                                   |
| `scanContentReferences.ts`   | Routes, media paths, heroes, titles, and pricing catalog cross-checks |
| `run-localize.ts`            | CLI entry — smoke loaders, then content scan (optional `--scope=`)    |

## Commands

```bash
# Smoke loaders + full content-architecture scan
pnpm run audit:localize

# Limit to one page scope (example)
pnpm exec tsx scripts/content-audit/run-localize.ts --scope=home

# Vitest gates
pnpm exec vitest run tests/audit/contentArchitecture.test.ts
pnpm exec vitest run tests/audit/contentReferences.test.ts
# or all audits:
pnpm run test:audit
```

Exit code `1` when findings remain.

## When to run

- After changing `content/*.json`, `src/logic/**` loaders, or page/templates
  wiring
- When localizing a route page-by-page
- Not part of `pnpm run check` today — run explicitly (or via `test:audit`)

## How to extend

1. Add a rule id in `types.ts`.
2. Detect in `scanContentArchitecture.ts` (or a new `scan*.ts` imported by the
   CLI).
3. Keep findings scoped via `routeScope.ts` so `--scope=` stays useful.
4. Wire the new scan into `run-localize.ts` and the vitest file if it must stay
   GREEN.

Related docs: `content/README.md`.
