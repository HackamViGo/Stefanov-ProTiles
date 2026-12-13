---
kind: decision
id: ADR-0032
title: "Dependency updates of 2026-12-13 are applied on dev in one batch"
status: active
created: 2026-12-13
updated: 2026-12-13
owner: human
---

## Dependency updates of 2026-12-13 are applied on dev in one batch

Dependency versions are frozen. On 2026-12-13 the owner asked for every open
Dependabot alert and pull request to be applied.

The Dependabot pull requests target `main` and change gate files
(`package.json`, the workflow). `gate-adr` requires a decision record with such
a change, and Dependabot cannot write one, so their check fails. The updates
are applied on `dev` instead, and the owner runs the command that changes a
gate file.

- Alerts, lockfile only: `cross-spawn` 7.1.2, `minimatch` 11.0.12.
- `eslint` 10.16.0, `globals` 17.15.0, `@types/node` 26.6.11,
  `@commitlint/cli` 21.3.0, `postcss` 8.5.34.
- `actions/setup-node` 7.2.0 in the quality gate workflow. The agents profile
  cannot write to `.github/`, so the owner made this change too.

## Consequences

Versions stay exact and frozen until the owner asks again. Dependabot closes
its pull requests when `main` has the versions.
