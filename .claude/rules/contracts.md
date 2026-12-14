---
paths:
  - "src/contracts/**"
---

# src/contracts/ (view models and pure helpers, no I/O)

Start at: `<slug>/`. Calculator engine: `calculator/flow.ts` (steps),
`answers.ts`, `advance.ts`, `summary.ts`, types in `types.ts`. Hand-off:
`handoff/handoffPayload.ts`.

- Imports nothing from `logic`, `ui`, `app` or hooks.
- One URL → `<slug>/`, every route → `site/`, anything else → `shared/`.
- JSON object checks: reuse `shared/assertJsonRecord.ts`, do not copy it
  (jscpd fails on clones).

Check with: `pnpm run lint:cruise`, `pnpm run test:coverage`.
