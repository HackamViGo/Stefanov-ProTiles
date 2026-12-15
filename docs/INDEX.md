---
kind: standard
id: docs-index
title: "Documentation index"
status: active
created: 2026-11-26
updated: 2026-12-15
owner: human
related:
  - ../ARCHITECTURE.md
  - ../GLOSSARY.md
  - ../GLOSSARY-MAP.md
  - runbooks/add-page-slug.md
---

## Documentation index

| Folder                   | Purpose                                          |
| ------------------------ | ------------------------------------------------ |
| [guides/](guides/)       | Copy, media, and SEO for editors.                |
| [reference/](reference/) | Stable technical references (no procedures).     |
| [runbooks/](runbooks/)   | Setup, deploy, troubleshoot, add routes.         |
| [schemas/](schemas/)     | YAML schemas for doc frontmatter and TSDoc tags. |
| [standards/](standards/) | Engineering rules (naming, tests, contributing). |
| [templates/](templates/) | Frontmatter templates for new docs.              |

**Reports:** repo-root `reports/` holds remediation / gate notes.

**Plan:** [`PLAN.md`](../PLAN.md) at the repo root holds the goal and a
checklist of what is left, by page.

## superpowers/

- `specs/` and `plans/`: design documents and implementation plans written
  by the Superpowers skills (ADR-0026).

## guides/

- [content-guide.md](guides/content-guide.md) — Edit Bulgarian
  copy in `content/*.json` only.
- [images-and-media.md](guides/images-and-media.md) — Paths under
  `public/media/` and JSON URLs.
- [seo-and-analytics.md](guides/seo-and-analytics.md) — SEO metadata and
  analytics hooks.
  — UX, cache, and stack. Layers, folders, and tokens are linked, not repeated.
- [mobile-experience-plain-language.md](guides/mobile-experience-plain-language.md)
  — Mobile rules in plain language (non-technical).

## reference/

- [price-list rules](pages/price-list/rules.md)
- [contacts rules](pages/contacts/rules.md)
- [gates.md](reference/gates.md)
  — Mobile rules mapped to WCAG, heuristics, Motion, Next.js.

## adrs/

Active ADRs live under [adrs/](adrs/).

## runbooks/

- [setup.md](runbooks/setup.md)
- [deployment.md](runbooks/deployment.md)
- [troubleshooting.md](runbooks/troubleshooting.md)
- [projects-gallery-media.md](runbooks/projects-gallery-media.md)
- [exterior-deck-media.md](runbooks/exterior-deck-media.md) — rebuild the
  decking animation of the exterior service.
- [add-page-slug.md](runbooks/add-page-slug.md) — add a public page slug.
