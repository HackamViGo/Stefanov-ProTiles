---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: draft
created: 2026-11-04
updated: 2026-11-09
owner: human
related:
  - TREE.md
  - DESIGN-SYSTEM.md
  - UI-LOGIC-DATA.md
  - docs/standards/contributing.md
  - docs/runbooks/add-marketing-page.md
  - docs/plan/calculator-completion.md
  - docs/plan/src-layer-layout-refactor.md
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/standards/eslint-size-limits.md
  - docs/superpowers/plans/2026-11-04-remaining-marketing-routes.md
  - .dependency-cruiser.cjs
  - src/app/layout.tsx
  - src/components/templates/SiteShellTemplate.tsx
  - src/site/marketing/loadSiteChrome.ts
---

# Architecture

How the codebase is structured. Visual rules live in `DESIGN-SYSTEM.md`. Folder paths and routes live in `project.config.json` and `TREE.md`.

## Three columns

| Column    | Responsibility                            | Location                                    |
| --------- | ----------------------------------------- | ------------------------------------------- |
| **UI**    | Layout, components, routes, theme CSS     | `src/app/`, `src/components/`, `src/theme/` |
| **Logic** | Read Data, validate, calculate, send mail | `src/site/`                                 |
| **Data**  | Copy, catalog rows                        | `content/`                                  |

Logic does not import React, Next, or UI modules. UI below the page does not read JSON under `content/`. Enforcement: `.dependency-cruiser.cjs` (single config; paths aligned with `project.config.json`).

## UI levels (inside the UI column only)

Atom → molecule → organism → template → **page**.

Import direction is strict: lower levels never import higher levels. A template arranges organisms; it does not call Logic or read Data.

## The page is the seam

Each route’s `page.tsx` (target: ≤60 lines):

1. Calls **Logic** (`loadHomePage`, `loadServicesPage`, `loadPriceListPage`, …).
2. Renders **UI** (template or organisms) with the returned view model.

Pages may import Logic and templates. They must not import `content/` as a module or embed business rules.

`src/app/api/inquiry/route.ts` is a thin HTTP door: parse request, delegate to `src/site/inquiry/`, return response. No validation rules in the route file.

## Site shell (every route)

Target layout:

- **`SiteHeader`** and **`SiteFooter`** once in `src/app/layout.tsx`, inside `<main id="main">` for page content only between them.
- **Logic:** `loadSiteChrome()` reads `content/navigation.json` and footer copy (from `content/home-hero.json` or a dedicated site file) and supplies header/footer props.
- **Header** resolves the active nav link with `usePathname()` (client), not per-page `currentPath` props.

**Transition:** Home chrome now lives in `layout.tsx` via `loadSiteChrome()` and `SiteShell`.

## Hero naming (home vs inner pages)

Two different organisms — names match their CSS and role:

| Name           | CSS          | Route                      | Role                                                                                                                                                                                                            |
| -------------- | ------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Hero`**     | `.hero`      | `/` only                   | Full-bleed marketing block: photo, scrim, split title (`titleLead` + italic `titleItalic`), actions, side chip. Component: `src/components/organisms/Hero.tsx`. Data: `content/home-hero.json` → `hero`.        |
| **`PageHero`** | `.page-hero` | All other marketing routes | Compact title band: eyebrow, H1, lead via `SectionHeading`. Component: `src/components/organisms/PageHero.tsx` (to add). Copy: per-route entries in Data (e.g. `content/page-hero.json`), not `home-hero.json`. |

Do not reuse `Hero` on inner pages or `PageHero` on home. Keep the two organisms separate by route.

## Logic modules

| Area            | Path                                 | Reads                                                   |
| --------------- | ------------------------------------ | ------------------------------------------------------- |
| Shared JSON IO  | `src/site/shared/readContentJson.ts` | Files under `content/` (fs only)                        |
| Marketing pages | `src/site/marketing/`                | `home-hero.json`, `navigation.json`, `services.json`, … |
| Pricing catalog | `src/site/pricing/`                  | `content/list-of-prices.json` for tariff rows           |
| Inquiry         | `src/site/inquiry/`                  | Messages/config from Data; sends via server             |

**Single price source:** `content/list-of-prices.json` feeds the public price-list page.

## Calculator (`/calculator`)

One **client wizard** serves every branch (`bathroom`, `interior`, `exterior`, `staircase`): shared hooks (`src/hooks/calculator/`), molecules/organisms, Logic (`src/site/calculator/`), and estimate rules (`src/contracts/calculator/`). Branch steps and copy live in `content/calculator/*.json`, not in per-branch component folders.

Folder-scoped ESLint size limits for calculator paths are policy [ADR-0001](docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md); numeric caps are in [eslint-size-limits.md](docs/standards/eslint-size-limits.md). Feature completion tasks stay in [calculator-completion.md](docs/plan/calculator-completion.md).

## Data conventions

- Paths and route map: `project.config.json` → `data.*`, `ui.routes`.
- No duplicate copy in TypeScript under `src/app/` (Bulgarian user strings belong in JSON).
- `readContentJson` is imported only from `src/site/**`, not from pages or components.

## Config and checks

- **Paths:** `project.config.json` — single source for tooling (`dependency-cruiser`, Stylelint overrides, TSDoc roots).
- **Boundaries:** `pnpm cruise` / lint pipeline includes dependency-cruiser.
- **Docs ↔ code:** `@file` in source points at a standard doc; that doc’s `related:` lists the file (see `docs/standards/tsdoc.md`).

## Related documents (not architecture)

- `DESIGN-SYSTEM.md` — look and component inventory.
- `UI-LOGIC-DATA.md` — narrative on the three columns.
- `TREE.md` — directory tree and route list.
- `docs/superpowers/plans/2026-11-04-remaining-marketing-routes.md` — rollout plan for remaining routes.
