---
kind: standard
id: tree
title: "Project tree — Stefanov ProTiles"
status: draft
created: 2026-11-03
updated: 2026-11-04
owner: human
related:
  - ARCHITECTURE.md
  - DESIGN-SYSTEM.md
  - UI-LOGIC-DATA.md
  - docs/standards/naming.md
  - docs/standards/secrets.md
  - docs/schemas/document.schema.yaml
  - scripts/validate-frontmatter.ts
  - .dependency-cruiser.cjs
  - project.config.json
---

# Tree

What **belongs** in each folder — not a live file list. Route paths and JSON paths are canonical in [`project.config.json`](project.config.json).

Three columns: **UI** (`src/`), **Logic** (`src/site/`), **Data** (`content/`). Docs in `docs/`. Scripts in `scripts/`. Static assets in `public/`. Look and feel in `DESIGN-SYSTEM.md`.

The page is the seam. It reads Data, calls Logic, and fills the template. Logic reads Data and does not paint a screen. An atom, molecule, organism, and template do not read Data and do not call Logic.

Excluded from this tree: `node_modules/`, `.next/`, `.git/`, coverage and build caches.

```
.
├── content/                              Data — Bulgarian copy, numbers, URLs only; no logic
│   ├── *.json                            one file per page or shared chrome slice (see project.config data.*)
│   └── calculator/                       one JSON per calculator branch (questions, labels, step copy; not prices)
│
├── src/
│   ├── app/                              UI — App Router pages (≤60 lines each)
│   │   ├── layout.tsx                    global shell: header, main#main, footer
│   │   ├── globals.css                   imports theme layers
│   │   ├── page.tsx                      home route
│   │   ├── <route>/page.tsx              one folder per public route from project.config ui.routes
│   │   ├── design/page.tsx               dev previews only
│   │   └── api/
│   │       └── inquiry/route.ts          thin HTTP door → site/inquiry; no rules in the route file
│   │
│   ├── components/                       UI — Atomic Design (import direction: page → template → organism → molecule → atom)
│   │   ├── atoms/                        single elements; no site copy; no imports from other components
│   │   ├── molecules/                    2–4 atoms, one small job
│   │   ├── organisms/                    self-contained blocks; optional client state
│   │   │   ├── layout/                   site header and footer
│   │   │   ├── home/                     sections used only on /
│   │   │   ├── shared/                   cross-route sections (e.g. page hero, prose, CTA band)
│   │   │   ├── <route-or-domain>/        bodies tied to one route or domain (contacts, pricing, calculator, …)
│   │   └── templates/                    arrange organisms; no business rules; no Bulgarian strings
│   │
│   ├── hooks/                            UI — client hooks (forms, theme, nav); may call fetch/API; never read content/ or import site/
│   │
│   ├── contracts/                        shared view-model types (+ pure session helpers, no I/O); imported by Logic and UI
│   │
│   ├── site/                             Logic — plain TypeScript; no React, Next, or components
│   │   ├── shared/readContentJson.ts     only module that reads JSON from disk under content/
│   │   ├── chrome/                       navigation, footer, and site-meta view models for layout/metadata
│   │   ├── marketing/                    load*Page for marketing routes; parsers and mappers for home and inner heroes
│   │   ├── pricing/                      catalog load/validate, price-list page loader, catalog helpers; inquiry URL helpers when needed
│   │   ├── calculator/                   estimates, loadCalculatorPage; types re-exported from contracts
│   │   └── inquiry/                      validation, types, processInquiry, public contact config
│   │
│   └── theme/                            UI — CSS only
│       ├── tokens.css                    entry re-export
│       ├── tokens/                       design tokens (primitives, scale, themes)
│       └── site/                         route and component styles (base, header, hero, buttons, per-feature sheets)
│
├── public/
│   └── media/                            images and static files referenced from Data URLs
│
├── scripts/                              repo maintenance (frontmatter gate, checks, audits)
│
└── docs/
    ├── standards/                        architecture and engineering standards
    ├── schemas/                          doc frontmatter and tooling schemas
    ├── plan/                             human checklists
    ├── superpowers/plans/                dated implementation plans
    ├── templates/                        doc templates
    └── diagrams/                         optional architecture diagrams
```

## UI levels (same column only)

Atom → molecule → organism → template → **page**. Lower levels never import higher levels. Templates do not call Logic or read Data.

## Logic layout (by job)

| Folder        | Holds                                                            |
| ------------- | ---------------------------------------------------------------- |
| `shared/`     | JSON IO used by all Logic                                        |
| `chrome/`     | Header/footer props from navigation + footer Data                |
| `marketing/`  | `loadHomePage`, `loadServicesPage`, … and shared parsers         |
| `pricing/`    | `list-of-prices.json`, price list page, shared catalog utilities |
| `calculator/` | Step flow, validation, estimates, calculator page loader         |
| `inquiry/`    | Inquiry payload rules and sending                                |

## Data layout (by job)

| Area            | Files                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Global chrome   | navigation, footer, optional chrome-ui                                                         |
| Home            | home, trust, testimonials, services/projects slices as needed                                  |
| Inner pages     | page-hero.json and/or per-route JSON (about, contacts, privacy, pricing-page, calculator-page) |
| Catalog         | single pricing catalog JSON for list + calculator                                              |
| Calculator copy | `calculator/<branch>.json` per category                                                        |

Single source for **prices**: pricing catalog JSON. Calculator branch JSON holds questions and labels only.

## Config and enforcement

- Paths and routes: `project.config.json`
- Import boundaries: `.dependency-cruiser.cjs` (single config; paths aligned with `project.config.json`)
- Naming: `docs/standards/naming.md`

Direction inside UI: an atom does not know a molecule. A molecule uses only atoms. An organism uses atoms and molecules. A template arranges organisms. The page fills the template.
