---
kind: runbook
id: add-page-slug
title: "Add a public page slug"
status: draft
created: 2026-11-26
updated: 2026-11-26
owner: human
related:
  - ../standards/runbooks.md
  - ../templates/runbook.md
  - ../../ARCHITECTURE.md
  - ../INDEX.md
---

## Add a public page slug

## When

When the owner asks to add a new public route slug (one of the page domains).

## Steps

1. Confirm the slug with the owner and register it in `project.config.json`.
2. Add Data under `content/<slug>/` and a Logic `load*Page` + template/page seam
   per ARCHITECTURE.md.
3. Update GLOSSARY-MAP.md / navigation content as needed.
4. Run `pnpm run check:push` (or `pnpm run check:ci` before release).

## Done when

The new slug is listed in the route registry, loads through Logic, and gates are
green.
