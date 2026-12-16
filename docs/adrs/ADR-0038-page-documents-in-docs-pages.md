---
kind: decision
id: ADR-0038
title: "Page documents live in docs/pages and SPEC.md lists rule IDs"
status: active
created: 2026-12-15
updated: 2026-12-15
owner: human
---

## Page documents live in docs/pages and SPEC.md lists rule IDs

`SPEC.md` had grown past 600 lines and one page's documents were spread over
several folders.

The owner decided on 2026-12-15:

- Each page has a folder in `docs/pages/` with its rules, and its design and
  plan when finished. The calculator has one file per branch and `common.md`.
- `SPEC.md` keeps only the rule IDs and the enforcement map. `spec-ids` still
  reads it, so a test cannot cite a rule that is not listed.
- `lint:md`, `format:check` and `lint:frontmatter` skip `docs/pages/`.
