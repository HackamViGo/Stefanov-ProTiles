---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
related:
  - TREE.md
  - DESIGN-SYSTEM.md
  - UI-LOGIC-DATA.md
  - docs/guides/agent-reference-ui-architecture.md
  - docs/standards/contributing.md
  - docs/runbooks/add-marketing-page.md
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/decisions/ADR-0003-src-layer-architecture.md
  - docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md
  - docs/standards/eslint-size-limits.md
  - .dependency-cruiser.cjs
  - src/app/layout.tsx
  - src/ui/components/templates/site/SiteShellTemplate.tsx
  - src/logic/site/loadSiteChrome.ts
---

## Architecture

How the codebase is structured. Visual rules live in `DESIGN-SYSTEM.md`. Folder
responsibilities live in `TREE.md`. Canonical route paths and Data path registry
live in `project.config.json`. Src layout is canonical in
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md).

## Columns (UI, Logic, Contracts, Data)

| Column        | Responsibility                            | Location                                                         |
| ------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| **UI**        | Layout, components, routes, theme CSS     | `src/app/`, `src/ui/components/`, `src/ui/hooks/`, `src/ui/CSS/` |
| **Logic**     | Read Data, validate, calculate, send mail | `src/logic/`                                                     |
| **Contracts** | View-model types shared by Logic and UI   | `src/contracts/`                                                 |
| **Data**      | Copy, catalog rows                        | `content/`                                                       |

Logic does not import React, Next, or UI modules. UI below the page does not
read JSON under `content/` and does not import Logic (it imports
`src/contracts/` only). Enforcement: `.dependency-cruiser.cjs` (single config;
paths aligned with `project.config.json`).

## UI levels (inside the UI column only)

Atom → molecule → organism → template → **page**.

Import direction is strict: lower levels never import higher levels. A template
arranges organisms; it does not call Logic or read Data.

## The page is the seam

Each route’s `page.tsx`:

1. Calls **Logic** (`loadHomePage`, `loadServicesPage`, `loadPriceListPage`, …).
2. Renders one **template** with the returned view model.

Pages may import Logic and templates. They must not import `content/` as a
module or embed business rules.

`src/app/api/inquiry/route.ts` is a thin HTTP door: **HTTP boundary** checks
(Content-Type, body size, JSON parse) stay in the route; **domain validation**
and sending live in `src/logic/contacts/` (`parseInquiryJson`,
`processInquirySubmission`).

**Limited server-actions exception:** where dependency-cruiser allows, a small
`actions.ts` next to an `app/` route may call Logic so other app files (for
example `not-found.tsx` → `app/home/actions.ts`) do not import `src/logic/`
directly. Prefer page → loader for normal pages; do not treat this as a general
UI→Logic path.

## Site shell (every route)

- **`SiteHeader`** and **`SiteFooter`** once via `SiteShellTemplate` in
  `src/app/layout.tsx`, **outside** `<main id="main">`. Only page children
  render inside `main`.
- **Logic:** `loadSiteChrome()` in `src/logic/site/` reads navigation and footer
  copy from Data and supplies header/footer props.
- **Header** resolves the active nav link with `usePathname()` (client), not
  per-page `currentPath` props.

Home and every inner route share chrome via `layout.tsx`, `loadSiteChrome()`,
and `SiteShellTemplate`.

## Subpages

Shipped dynamic detail routes: `app/services/[slug]/page.tsx` and
`app/projects/[slug]/page.tsx`. Data stays under the owning top-level
`content/<slug>/`. Logic, contracts, templates, organisms, and hooks mirror the
same folder trail under that slug when the route needs them. Flow-only JSON
under one route (for example `content/calculator/bathroom.json`) is not a
subpage.

## Rendering and CSP

Public HTML routes are **dynamically rendered** so each response can carry a
fresh CSP nonce from [`src/proxy.ts`](src/proxy.ts). That is intentional: static
CDN HTML caching is traded for a strict `script-src` that still lets Next.js
hydrate. Details:
[ADR-0005](docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md).

## Hero naming (home vs inner pages)

Two different organisms — names match their CSS and role:

| Name           | CSS          | Route                      | Role                                                                                                                                                                                                     |
| -------------- | ------------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Hero`**     | `.hero`      | `/` only                   | Full-bleed marketing block: photo, scrim, split title (`titleLead` + italic `titleItalic`), actions, side chip. Component: `src/ui/components/organisms/home/Hero.tsx`. Data: `content/home/` hero JSON. |
| **`PageHero`** | `.page-hero` | All other marketing routes | Compact title band: eyebrow, H1, lead via `SectionHeading`. Component: `src/ui/components/organisms/shared/PageHero.tsx`. Copy: per-route Data under `content/`, not home hero JSON.                     |

Do not reuse `Hero` on inner pages or `PageHero` on home. Keep the two organisms
separate by route.

## Logic modules

Roots use **`site/`**, **`shared/`**, and **`<slug>/`** under `src/logic/` per
ADR-0003.

| Area            | Path                                         | Reads                                               |
| --------------- | -------------------------------------------- | --------------------------------------------------- |
| Shared JSON IO  | `src/logic/shared/readContentJson.ts`        | Files under `content/` (fs only)                    |
| Marketing pages | `src/logic/<slug>/`, `src/logic/shared/`     | Route JSON under `content/{slug}/`, `content/site/` |
| Pricing catalog | `src/logic/shared/`, `src/logic/price-list/` | `content/site/list-of-prices.json`, price-list copy |
| Inquiry         | `src/logic/contacts/`                        | Messages/config from Data; sends via server         |

**Single price source:** `content/site/list-of-prices.json` (and route-owned
labels) feeds the public price-list page.

## Calculator (`/calculator`)

One **client wizard** serves every branch (`bathroom`, `interior`, `exterior`,
`staircase`): shared hooks (`src/ui/hooks/calculator/`), molecules/organisms,
Logic (`src/logic/calculator/`), and estimate rules
(`src/contracts/calculator/`). Branch steps and copy live in
`content/calculator/*.json`, not in per-branch component folders.

Folder-scoped ESLint size limits for calculator paths are policy
[ADR-0001](docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md);
numeric caps are in
[eslint-size-limits.md](docs/standards/eslint-size-limits.md). Calculator
execution plan snapshot: `docs/plan/archive/calculator-completion.md` (local
snapshot, gitignored); ongoing policy is ADR-0001.

## Data conventions

- Paths and route map: `project.config.json` → `data.*`, `ui.routes`.
- Nine-folder `content/` layout:
  [ADR-0002](docs/decisions/ADR-0002-content-layer-folder-layout.md).
- No duplicate copy in TypeScript under `src/app/` (Bulgarian user strings
  belong in JSON).
- `readContentJson` is imported only from Logic (`src/logic/**`), not from pages
  or components. Project gallery discovery also uses
  `listProjectGalleryImages.ts` in `logic/shared/` (`fs` on
  `public/media/projects/`).

## Config and checks

- **Paths:** `project.config.json` — single source for tooling
  (`dependency-cruiser`, Stylelint overrides, TSDoc roots).
- **Boundaries:** `pnpm cruise` / lint pipeline includes dependency-cruiser.
- **Docs ↔ code:** `@file` in source points at a standard doc; that doc’s
  `related:` lists the file (see `docs/standards/tsdoc.md`).

## Related documents (not architecture)

- `DESIGN-SYSTEM.md` — look and component inventory.
- `UI-LOGIC-DATA.md` — narrative on the four columns (Data, Logic, Contracts,
  UI).
- `TREE.md` — folder responsibilities (routes: `project.config.json`).
- `docs/plan/product-backlog.md` — open product work;
  `docs/runbooks/add-marketing-page.md` — new route checklist.
