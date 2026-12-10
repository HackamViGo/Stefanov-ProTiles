---
kind: standard
id: docs-index
title: "Documentation index"
status: active
created: 2026-11-26
updated: 2026-12-10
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

## agents/

- [task-template.md](agents/task-template.md) — the issue template, Definition
  of Ready and the checklist before writing.
- [lead-agent.md](agents/lead-agent.md) — instructions for the Cursor parent
  agent.
- [issue-tracker.md](agents/issue-tracker.md) — GitHub conventions for the
  skills.
- [triage-labels.md](agents/triage-labels.md) — label vocabulary.
- [workflows.md](agents/workflows.md) — gates and skill routing.
- [domain.md](agents/domain.md) — how agents consume `GLOSSARY.md` /
  `GLOSSARY-MAP.md`, ADRs and rule IDs.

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

- [price-list-spec.md](reference/price-list-spec.md)
- [contacts-spec.md](reference/contacts-spec.md)
- [gates.md](reference/gates.md)
- [backlog.md](reference/backlog.md)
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
