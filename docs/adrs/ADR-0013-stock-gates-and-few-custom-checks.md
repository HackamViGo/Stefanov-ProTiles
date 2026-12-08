---
kind: decision
id: ADR-0013
title: "Gates are stock tools plus a few small custom checks"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Gates are stock tools plus a few small custom checks

The old gates were about 45 scripts, many of them path lists that drifted and
blocked work. The new set uses stock tools (tsc, ESLint, dependency-cruiser,
knip, jscpd, stylelint, markdownlint, vitest, Playwright) and only a few
custom checks, each tied to a rule in `SPEC.md`. There is no per-file line cap,
only function limits and a size report, and no `OVERCAP.md`.

## Consequences

Coverage thresholds apply only to the calculator contracts and the catalog
loader, where bugs cost money. Golden price scenarios guard the rest. The
details are in `docs/reference/gates.md`.
