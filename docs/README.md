# Documentation index

| Folder                   | Purpose                                                |
| ------------------------ | ------------------------------------------------------ |
| [guides/](guides/)       | Copy, media, and SEO for editors.                      |
| [plan/](plan/)           | Checklists, refactor notes, calculator execution plan. |
| [reference/](reference/) | Stable technical references (no procedures).           |
| [runbooks/](runbooks/)   | Setup, deploy, troubleshoot, add routes.               |
| [schemas/](schemas/)     | YAML schemas for doc frontmatter and TSDoc tags.       |
| [standards/](standards/) | Engineering rules (naming, tests, contributing).       |
| [templates/](templates/) | Frontmatter templates for new docs.                    |

`docs/superpowers/plans/` is **absent** in this repository (no dated one-off
plan tree under docs).

**Reports:** repo-root `reports/` holds remediation / gate notes. Axis audit
write-ups live under `docs/plan/axis-prompts/*/reports/` (per-axis folders).

## guides/

- [content-guide.md](guides/content-guide.md) — Edit Bulgarian copy in
  `content/*.json` only.
- [images-and-media.md](guides/images-and-media.md) — Paths under
  `public/media/` and JSON URLs.
- [seo-and-analytics.md](guides/seo-and-analytics.md) — SEO metadata and
  analytics hooks.
- [agent-reference-ui-architecture.md](guides/agent-reference-ui-architecture.md)
  — UX, cache, and stack. Layers, folders, and tokens are linked, not repeated.

## plan/

- [product-backlog.md](plan/product-backlog.md) — Open product, SEO, inquiry,
  and process items.
- Other `plan/*.md` files are historical or deprecated specs — do not treat as
  current product rules. Layer truth: [ARCHITECTURE.md](../ARCHITECTURE.md).

## adrs/

- ADR-0001–0005 — deprecated (historical).
- [ADR-0006-knowledge-memory-protocol.md](adrs/ADR-0006-knowledge-memory-protocol.md)
  — active: knowledge-memory protocol and README traps.

## reference/

- [calculator-contact-channels.md](reference/calculator-contact-channels.md) —
  WA/Viber/`tel` URLs for final screen (Q9).

## runbooks/

See [runbooks/](runbooks/) (setup, deploy, add routes, gallery media, memory backup).

## standards/

- [ARCHITECTURE.md](../ARCHITECTURE.md) — layers, imports, calculator target,
  data reads vs mutations.
- [decisions.md](standards/decisions.md) — when to write an ADR.
