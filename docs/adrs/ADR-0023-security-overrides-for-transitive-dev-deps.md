---
kind: decision
id: ADR-0023
title: "Exact-version overrides for vulnerable transitive dev dependencies"
status: active
created: 2026-12-10
updated: 2026-12-10
owner: human
---

## Exact-version overrides for vulnerable transitive dev dependencies

Dependency versions are frozen. A security advisory on a **transitive dev-only**
package is the one exception: it is fixed with an exact-version entry in
`pnpm-workspace.yaml` `overrides`, never by upgrading a direct dependency.

First use (#106): `cross-spawn` 7.0.6 (via `eslint`; 1 critical, 2 high, all
Windows-only) to `7.1.1`, and `minimatch` 11.0.8 / 11.0.9 (via `eslint`,
`typescript-eslint`, `@vitest/eslint-plugin`, `markdownlint-cli`; 1 low) to
`11.0.10`. Neither package ships to the browser, and CI and Vercel build on
Linux, so the risk is low; the override clears the alerts on `main`.

## Consequences

Direct dependencies stay as they are. `pnpm-workspace.yaml` is a gate file, so
the change runs in an owner-attended session (`ALLOW_GATE_EDIT=1`) and the
lockfile is committed with it (`--frozen-lockfile` in CI). An override is
removed when a frozen direct dependency is upgraded past it.
