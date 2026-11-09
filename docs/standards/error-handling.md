---
kind: standard
id: error-handling
title: "Error handling"
status: draft
created: 2026-11-04
updated: 2026-11-10
owner: human
applies_to: ["src/**", "scripts/**", "tests/**"]
related:
  - tsdoc.md
  - ../../UI-LOGIC-DATA.md
  - ../decisions/ADR-0003-src-layer-architecture.md
---

# Error handling

A function that can throw documents each error with `@throws`, one entry per error. The tag rules are in `tsdoc.md`.

Field checks and sending for an inquiry live in `src/logic/contacts/` (pre-migration: `src/site/inquiry/`). Personal data and mail access live there. An atom, a molecule, an organism, and a template do not hold them.

`src/app/api/inquiry/route.ts` is a door to that logic. It contains no rules.

No error type list, HTTP status map, or user-facing message catalog is decided.
