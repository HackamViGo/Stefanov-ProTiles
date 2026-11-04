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
  - docs/standards/naming.md
  - .dependency-cruiser.mjs
  - project.config.json
---

# Tree

Three columns: **UI**, **Logic**, **Data**. Screen appearance is in `DESIGN-SYSTEM.md`.

The page is the seam. It reads Data, calls Logic, and fills the template. Logic reads Data and does not paint a screen. An atom, molecule, organism, and template do not read Data and do not call Logic.

```
.
├── content/                              Data
│   ├── services.json                     services
│   ├── projects.json                     projects
│   ├── pricelist.json                    prices
│   └── calculator/                       questions per branch
│       ├── bathroom.json
│       ├── interior.json
│       ├── exterior.json
│       └── staircase.json
├── src/
│   ├── theme/
│   │   ├── tokens.css                    UI — color, type, radius, shadow, spacing
│   │   └── brand.css                     UI — the mark
│   ├── components/                       UI
│   │   ├── atoms/
│   │   ├── molecules/
│   │   ├── organisms/
│   │   └── templates/
│   ├── app/                              UI — pages, ≤ 60 lines
│   │   ├── page.tsx                      /
│   │   ├── services/page.tsx             /services
│   │   ├── projects/page.tsx             /projects
│   │   ├── price-list/page.tsx           /price-list
│   │   ├── calculator/page.tsx           /calculator
│   │   ├── about-us/page.tsx             /about-us
│   │   ├── contacts/page.tsx             /contacts
│   │   ├── privacy-policy/page.tsx       /privacy-policy
│   │   └── design/page.tsx               /design, dev only
│   │   └── api/inquiry/route.ts          door to Logic, no rules inside
│   └── site/                             Logic
│       ├── calculator/                   totals, steps, flags
│       └── inquiry/                      validation and sending
├── tailwind.config.ts                    UI — classes from the tokens
└── public/
    └── media/                            placeholder photos
```

Direction inside UI: an atom does not know a molecule. A molecule uses only atoms. An organism uses atoms and molecules. A template arranges organisms. The page fills the template.
