---
kind: decision
id: ADR-0007
title: "Calculator is a hub plus four JSON-driven branch pages"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Calculator is a hub plus four JSON-driven branch pages

The old calculator copied its UI and hooks per branch (about 97 files, the
same code four times) and was rewritten five times in ten days. The calculator
is now one hub page (`<calculator>`) and four branch pages
(`<calculator>/<branch>`) that share one UI. Branches differ only by their
JSON, and the code has no `if (branch === …)`.

## Consequences

Adding a branch means adding a JSON file, not code. A branch that needs a
different control needs an owner decision (`SPEC.md` `C6-1`).
