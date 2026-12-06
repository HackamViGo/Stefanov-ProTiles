---
kind: standard
id: docs-index
title: "Documentation index"
status: active
created: 2026-11-26
updated: 2026-11-28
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

## agents/

- [workflows.md](agents/workflows.md) — gates and skill routing.
- [domain.md](agents/domain.md) — how agents consume `GLOSSARY.md` /
  `GLOSSARY-MAP.md` and ADRs.

## guides/

- [content-guide.md](guides/content-guide.md) — Edit Bulgarian
  copy in `content/*.json` only.
- [images-and-media.md](guides/images-and-media.md) — Paths under
  `public/media/` and JSON URLs.
- [seo-and-analytics.md](guides/seo-and-analytics.md) — SEO metadata and
  analytics hooks.
- [agent-reference-ui-architecture.md](guides/agent-reference-ui-architecture.md)
  — UX, cache, and stack. Layers, folders, and tokens are linked, not repeated.
- [mobile-experience-plain-language.md](guides/mobile-experience-plain-language.md)
  — Mobile rules in plain language (non-technical).

## reference/

- [calculator-contact-channels.md](reference/calculator-contact-channels.md)
- [STATE.md](reference/STATE.md) — Calculator v2 working state (wins over code).
- [system-design.md](reference/system-design.md) — Calculator design chapters
  synced from STATE.
- [calculator-target-ui-rebuild.md](reference/calculator-target-ui-rebuild.md)
  — Rebuild phases and owner-fixed component tables.
- [calculator-ui-inventory.md](reference/calculator-ui-inventory.md)
  — Target Atomic Design inventory for the calculator UI.
- [mobile-experience-technical.md](reference/mobile-experience-technical.md)
  — Mobile rules mapped to WCAG, heuristics, Motion, Next.js.

## adrs/

Active ADRs live under [adrs/](adrs/). Archived ADRs under
[adrs/archive/](adrs/archive/).

## runbooks/

- [setup.md](runbooks/setup.md)
- [deployment.md](runbooks/deployment.md)
- [troubleshooting.md](runbooks/troubleshooting.md)
- [projects-gallery-media.md](runbooks/projects-gallery-media.md)
- [knowledge-memory-backup.md](runbooks/knowledge-memory-backup.md)
- [add-page-slug.md](runbooks/add-page-slug.md) — add a public page slug.
