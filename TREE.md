---
kind: standard
id: tree
title: "Project tree — Stefanov ProTiles"
status: active
created: 2026-11-03
updated: 2026-11-15
owner: human
related:
  - ARCHITECTURE.md
  - DESIGN-SYSTEM.md
  - UI-LOGIC-DATA.md
  - docs/standards/naming.md
  - docs/standards/secrets.md
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/decisions/ADR-0003-src-layer-architecture.md
  - docs/runbooks/add-marketing-page.md
  - docs/schemas/document.schema.yaml
  - scripts/validate-frontmatter.ts
  - .dependency-cruiser.cjs
  - project.config.json
---

## Tree

What **belongs** in each folder — not a live file list. Route paths and JSON
paths are canonical in [`project.config.json`](project.config.json).

Canonical columns per
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md): **UI**
(`src/ui/`, `src/app/`), **Logic** (`src/logic/`), **Contracts**
(`src/contracts/`), **Data** (`content/`). Docs in `docs/`. Scripts in
`scripts/`. Static assets in `public/`. Look and feel in `DESIGN-SYSTEM.md`.

The page is the seam. It calls Logic (which reads Data) and fills the template.
Logic reads Data and does not paint a screen. An atom, molecule, organism, and
template do not read Data and do not call Logic.

Excluded from this tree: `node_modules/`, `.next/`, `.git/`, coverage and build
caches.

```text
.
├── content/                              Data — nine route folders + site/ (see ADR-0002); Bulgarian copy, numbers, URLs only
│   ├── site/                             shared chrome JSON (site-meta, nav, catalog, …)
│   ├── home/ … calculator/               one top-level folder per main route (eight routes + site)
│   └── cross-page-whitelist.yaml
│
├── src/
│   ├── app/                              Pages and API — App Router (one page.tsx per slug under app/<slug>/)
│   │   ├── layout.tsx                    global shell: header + footer outside main#main (page children inside)
│   │   ├── home/page.tsx                 public `/` (via rewrite from `/` → home; see ADR-0003)
│   │   ├── <slug>/page.tsx               one folder per public route from project.config ui.routes
│   │   ├── services/[slug]/page.tsx      service detail subpage (shipped)
│   │   ├── projects/[slug]/page.tsx      project gallery detail subpage (shipped)
│   │   └── api/
│   │       └── inquiry/route.ts          HTTP boundary checks in route; domain validation in logic/contacts
│   │
│   ├── logic/                            Logic — plain TypeScript; no React, Next, or UI imports
│   │   ├── shared/readContentJson.ts     only module that reads JSON from disk under content/
│   │   ├── site/                         sitewide loaders (chrome, meta, navigation parsers)
│   │   ├── shared/                       multi-route Logic (e.g. pricing catalog, parsePagesData)
│   │   ├── <slug>/                       route-owned loaders and parsers (home/, services/, contacts/, calculator/, …)
│   │   └── …                             placement: one URL → slug; every page → site/; else → shared/ (ADR-0003)
│   │
│   ├── contracts/                        view-model types (+ pure helpers, no I/O); Logic + UI import contracts
│   │   ├── site/                         sitewide contract types
│   │   ├── shared/                       cross-route types
│   │   └── <slug>/                       route-owned view models
│   │
│   └── ui/
│       ├── components/                   Atomic Design (import: page → template → organism → molecule → atom)
│       │   ├── atoms/                    single elements; no site copy
│       │   ├── molecules/                2–4 atoms; molecules/calculator/ for shared wizard controls
│       │   ├── organisms/                self-contained blocks; site/, shared/, <slug>/ as needed
│       │   └── templates/                arrange organisms; no business rules; no Bulgarian strings
│       ├── hooks/                        client hooks; may fetch API; never read content/ or import logic/
│       └── CSS/                          globals.css, tokens/, site/*.css — sole CSS root (no .ts/.tsx here)
│
├── public/
│   └── media/                            images and static files referenced from Data URLs
│
├── scripts/                              repo maintenance (frontmatter gate, checks, audits)
│
└── docs/
    ├── guides/                           editor-facing copy, media, SEO
    ├── runbooks/                         setup, deploy, troubleshoot, procedures
    ├── reference/                        stable technical references
    ├── standards/                        architecture and engineering standards
    ├── schemas/                          doc frontmatter and tooling schemas
    ├── plan/                             human checklists and execution plans
    ├── superpowers/plans/                optional local planning scratch (often empty)
    └── templates/                        doc templates
```

## Historical (removed)

| Legacy path (removed)     | Replaced by             |
| ------------------------- | ----------------------- |
| `src/site/**`             | `src/logic/**`          |
| `src/components/**`       | `src/ui/components/**`  |
| `src/hooks/**`            | `src/ui/hooks/**`       |
| `src/theme/**`            | `src/ui/CSS/**`         |
| `src/app/page.tsx` (home) | `src/app/home/page.tsx` |

Details: `docs/plan/archive/src-layer-layout-refactor.md` (local snapshot,
gitignored).

## UI levels (same column only)

Atom → molecule → organism → template → **page**. Lower levels never import
higher levels. Templates do not call Logic or read Data.

## Logic layout (by job, under `src/logic/`)

| Folder role | Holds                                                                     |
| ----------- | ------------------------------------------------------------------------- |
| `shared/`   | JSON IO (`readContentJson`) and multi-route Logic (catalog, parsers, …)   |
| `site/`     | Header/footer/meta loaders for every page                                 |
| `<slug>/`   | `loadHomePage`, `loadServicesPage`, inquiry on `contacts/`, calculator, … |

## Data layout (by job)

Nine top-level folders under `content/` per
[ADR-0002](docs/decisions/ADR-0002-content-layer-folder-layout.md). Single
source for **prices**: `content/site/list-of-prices.json` (and route-owned
display copy under `price-list/`).

## Config and enforcement

- Paths and routes: `project.config.json`
- Import boundaries: `.dependency-cruiser.cjs` (single config; paths aligned
  with `project.config.json`)
- Naming: `docs/standards/naming.md`
- Src layer policy:
  [ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md)

Direction inside UI: an atom does not know a molecule. A molecule uses only
atoms. An organism uses atoms and molecules. A template arranges organisms. The
page fills the template.
