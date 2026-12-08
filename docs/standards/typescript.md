---
kind: standard
id: typescript-strictness
title: "TypeScript strictness"
status: active
created: 2026-11-12
updated: 2026-11-15
owner: agent
related:
  - ./tech-stack.md
---

## TypeScript strictness

The repository uses one root `tsconfig.json` for the editor,
`pnpm run lint:types`, and `check:commit`.

## Compiler flags

- `strict`: enabled (all strict family defaults on).
- `noUncheckedIndexedAccess`: indexed reads may be `undefined`.
- `exactOptionalPropertyTypes`: optional props cannot be explicitly set to
  `undefined` unless the type allows it.
- `noPropertyAccessFromIndexSignature`: use bracket access for index-signature
  keys (common in JSON parsers).
- `verbatimModuleSyntax`: type-only imports must use `import type`.
- `noImplicitReturns`, `noImplicitOverride`, `noFallthroughCasesInSwitch`:
  control-flow and override safety.
- `allowJs`: `false` — product sources are TypeScript only.
- `skipLibCheck`: `true` — accepted speed trade-off for dependency `.d.ts`;
  revisit only after a typing incident.

Generated Next route types under `.next/types` and `.next/dev/types` are
included so plain `tsc` sees route helpers. `pnpm run build` (in `check:ci`)
clears `.next` before the production compile, not before every `tsc`. Keep a
prior local `next build` or `next dev` so `.next/types` exist when you run
`lint:types` alone.

## Type-check layers

1. **ESLint** `strictTypeChecked` on `src/**`, `scripts/**/*.ts`, `tests/**`,
   root `*.config.ts` (not generated `.next` types).
2. **Plain `tsc --noEmit`** on the same `include` list (`lint:types` /
   `check:commit`).

Production **`next build`** type-checks app sources and does not set
`typescript.ignoreBuildErrors`.

## External input

JSON from `content/`, inquiry bodies, URL hand-off params, and calculator
answers must be parsed from `unknown` with runtime checks in Logic or pure
`contracts/` helpers before types are trusted. Avoid blind `as TargetType` on
untrusted values.
