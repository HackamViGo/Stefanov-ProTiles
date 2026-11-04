---
kind: standard
id: testing
title: "Testing"
status: draft
created: 2026-11-04
updated: 2026-11-04
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - naming.md
---

# Testing

Unit tests run with Vitest. End-to-end tests run with Playwright. Accessibility checks run with axe through Playwright.

A test file uses the source name plus `.test.ts` and lives under `tests/`. The path rule is in `naming.md`.

No coverage number is set.
