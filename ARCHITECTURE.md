---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: draft
created: 2026-11-04
updated: 2026-11-10
owner: human
related:
  - TREE.md
  - DESIGN-SYSTEM.md
  - UI-LOGIC-DATA.md
  - docs/standards/contributing.md
  - docs/runbooks/add-marketing-page.md
  - docs/plan/archive/calculator-completion.md
  - docs/plan/archive/src-layer-layout-refactor.md
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/decisions/ADR-0003-src-layer-architecture.md
  - docs/standards/eslint-size-limits.md
  - docs/superpowers/plans/2026-11-04-remaining-marketing-routes.md
  - .dependency-cruiser.cjs
  - src/app/layout.tsx
  - src/components/templates/SiteShellTemplate.tsx
  - src/site/marketing/loadSiteChrome.ts
---

# Architecture

How the codebase is structured. Visual rules live in `DESIGN-SYSTEM.md`. Folder paths and routes live in `project.config.json` and `TREE.md`. **Target** src layout: [ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md).

**Pre-migration:** Logic still lives under `src/site/`; UI under `src/components/`, `src/hooks/`, and `src/theme/` until refactor phases complete. The tables below list **canonical** locations first, then legacy paths where the repo has not moved yet.

## Three columns

| Column    | Responsibility                            | Location (target)                                                |
| --------- | ----------------------------------------- | ---------------------------------------------------------------- |
| **UI**    | Layout, components, routes, theme CSS     | `src/app/`, `src/ui/components/`, `src/ui/hooks/`, `src/ui/CSS/` |
| **Logic** | Read Data, validate, calculate, send mail | `src/logic/`                                                     |
| **Data**  | Copy, catalog rows                        | `content/`                                                       |

Pre-migration UI paths: `src/components/`, `src/hooks/`, `src/theme/`, `src/app/globals.css`. Pre-migration Logic: `src/site/`.

Logic does not import React, Next, or UI modules. UI below the page does not read JSON under `content/` and does not import Logic. Enforcement: `.dependency-cruiser.cjs` (single config; paths aligned with `project.config.json`).

## UI levels (inside the UI column only)

Atom → molecule → organism → template → **page**.

Import direction is strict: lower levels never import higher levels. A template arranges organisms; it does not call Logic or read Data.

## The page is the seam

Each route’s `page.tsx` (target: ≤60 lines):

1. Calls **Logic** (`loadHomePage`, `loadServicesPage`, `loadPriceListPage`, …).
2. Renders **UI** (template or organisms) with the returned view model.

Pages may import Logic and templates. They must not import `content/` as a module or embed business rules.

`src/app/api/inquiry/route.ts` is a thin HTTP door: parse request, delegate to Logic (target: `src/logic/contacts/`; pre-migration: `src/site/inquiry/`), return response. No validation rules in the route file.

## Site shell (every route)

Target layout:

- **`SiteHeader`** and **`SiteFooter`** once in `src/app/layout.tsx`, inside `<main id="main">` for page content only between them.
- **Logic:** `loadSiteChrome()` reads navigation and footer copy from Data and supplies header/footer props (target: `src/logic/site/`; pre-migration: `src/site/marketing/loadSiteChrome.ts` and chrome parsers).
- **Header** resolves the active nav link with `usePathname()` (client), not per-page `currentPath` props.

**Transition:** Home chrome now lives in `layout.tsx` via `loadSiteChrome()` and `SiteShell`.

## Hero naming (home vs inner pages)

Two different organisms — names match their CSS and role:

| Name           | CSS          | Route                      | Role                                                                                                                                                                                                                                      |
| -------------- | ------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Hero`**     | `.hero`      | `/` only                   | Full-bleed marketing block: photo, scrim, split title (`titleLead` + italic `titleItalic`), actions, side chip. Component: `src/components/organisms/Hero.tsx` (target: `src/ui/components/organisms/`). Data: `content/home/` hero JSON. |
| **`PageHero`** | `.page-hero` | All other marketing routes | Compact title band: eyebrow, H1, lead via `SectionHeading`. Component: `PageHero` under organisms (target: `src/ui/components/organisms/shared/` when migrated). Copy: per-route Data under `content/`, not home hero JSON.               |

Do not reuse `Hero` on inner pages or `PageHero` on home. Keep the two organisms separate by route.

## Logic modules

Target roots use **`site/`**, **`shared/`**, and **`<slug>/`** under `src/logic/` per ADR-0003. Pre-migration paths under `src/site/` are the same jobs until Phase 3.

| Area            | Target path                                  | Pre-migration path                   | Reads                                               |
| --------------- | -------------------------------------------- | ------------------------------------ | --------------------------------------------------- |
| Shared JSON IO  | `src/logic/shared/readContentJson.ts`        | `src/site/shared/readContentJson.ts` | Files under `content/` (fs only)                    |
| Marketing pages | `src/logic/<slug>/`, `src/logic/shared/`     | `src/site/marketing/`                | Route JSON under `content/{slug}/`, `content/site/` |
| Pricing catalog | `src/logic/shared/`, `src/logic/price-list/` | `src/site/pricing/`                  | `content/site/list-of-prices.json`, price-list copy |
| Inquiry         | `src/logic/contacts/`                        | `src/site/inquiry/`                  | Messages/config from Data; sends via server         |

**Single price source:** `content/site/list-of-prices.json` (and route-owned labels) feeds the public price-list page.

## Calculator (`/calculator`)

One **client wizard** serves every branch (`bathroom`, `interior`, `exterior`, `staircase`): shared hooks (`src/ui/hooks/calculator/`; pre-migration: `src/hooks/calculator/`), molecules/organisms, Logic (`src/logic/calculator/`; pre-migration: `src/site/calculator/`), and estimate rules (`src/contracts/calculator/`). Branch steps and copy live in `content/calculator/*.json`, not in per-branch component folders.

Folder-scoped ESLint size limits for calculator paths are policy [ADR-0001](docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md); numeric caps are in [eslint-size-limits.md](docs/standards/eslint-size-limits.md). Calculator execution plan is archived in [calculator-completion.md](docs/plan/archive/calculator-completion.md); ongoing policy is ADR-0001.

## Data conventions

- Paths and route map: `project.config.json` → `data.*`, `ui.routes`.
- Nine-folder `content/` layout: [ADR-0002](docs/decisions/ADR-0002-content-layer-folder-layout.md).
- No duplicate copy in TypeScript under `src/app/` (Bulgarian user strings belong in JSON).
- `readContentJson` is imported only from Logic (`src/logic/**`; pre-migration: `src/site/**`), not from pages or components.

## Config and checks

- **Paths:** `project.config.json` — single source for tooling (`dependency-cruiser`, Stylelint overrides, TSDoc roots).
- **Boundaries:** `pnpm cruise` / lint pipeline includes dependency-cruiser.
- **Docs ↔ code:** `@file` in source points at a standard doc; that doc’s `related:` lists the file (see `docs/standards/tsdoc.md`).

## Related documents (not architecture)

- `DESIGN-SYSTEM.md` — look and component inventory.
- `UI-LOGIC-DATA.md` — narrative on the three columns.
- `TREE.md` — directory tree and route list.
- `docs/superpowers/plans/2026-11-04-remaining-marketing-routes.md` — rollout plan for remaining routes.
