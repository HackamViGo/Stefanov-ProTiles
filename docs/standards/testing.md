---
kind: standard
id: testing
title: "Testing"
status: draft
created: 2026-11-04
updated: 2026-11-06
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - naming.md
---

# Testing

Unit and audit tests run with Vitest under `tests/`. Browser end-to-end tests are not wired yet; add them when a route needs regression coverage beyond the audit gates.

A test file uses the source name plus `.test.ts` and lives under `tests/`. The path rule is in `naming.md`.

No coverage number is set.
