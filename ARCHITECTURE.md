---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: active
created: 2026-11-04
updated: 2026-11-24
owner: human
related:
  - TREE.md
  - DESIGN-SYSTEM.md
  - docs/guides/agent-reference-ui-architecture.md
  - docs/reference/calculator-contact-channels.md
  - docs/standards/contributing.md
  - docs/standards/error-handling.md
  - docs/standards/eslint-size-limits.md
  - docs/standards/secrets.md
  - docs/standards/tsdoc.md
  - docs/runbooks/add-marketing-page.md
  - src/app/layout.tsx
  - src/ui/components/templates/site/SiteShellTemplate.tsx
  - src/logic/site/loadSiteChrome.ts
---

## Architecture

How the codebase is structured. Visual rules live in `DESIGN-SYSTEM.md`. Folder
responsibilities live in `TREE.md`. Canonical route paths and Data path registry
live in `project.config.json`. **This file is the sole source of truth** for
layers, imports, data loading vs mutations, size rules (with
`docs/standards/eslint-size-limits.md` and ESLint), and the calculator target
shape. **Atomic design** (atom → molecule → organism → template → page) is
authoritative in `.cursor/skills/frontend/**` only.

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

Atom → molecule → organism → template → **page**. Level rules, boundaries, and
workflows: `.cursor/skills/frontend/SKILL.md` and `reference/atomic/*.md`.

Import direction is strict: lower levels never import higher levels. A template
arranges organisms; it does not call Logic or read Data. There is no generic
Card atom. Cards are molecules or sections built from molecules.

### Imports and size

| Layer                           | May import                                                         | May not import                                       | Size                                         |
| ------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------- |
| Atom                            | no other component                                                 | molecule, organism, template, `src/logic`, `src/app` | 60 lines                                     |
| Molecule                        | atoms (local `useState` is fine)                                   | molecule, organism, template, `src/logic`, `src/app` | 100 lines                                    |
| Organism                        | atoms, molecules, `src/ui/hooks`                                   | other organisms, template, `src/logic`, `src/app`    | 160 lines                                    |
| Template                        | atoms, molecules, organisms                                        | `src/logic`, `src/app`, any hook or state            | 80 lines                                     |
| Page (`page.tsx`, `layout.tsx`) | templates, loaders from `src/logic`                                | atoms, molecules, organisms                          | `page.tsx` ≤25 lines, `layout.tsx` ≤40 lines |
| Logic (`src/logic`)             | `content/`, `fs`, other `src/logic/**`, types from `src/contracts` | React, components, hooks, theme, `src/app`           | —                                            |
| Data (`content/`)               | text, numbers, URLs                                                | logic, JSX                                           | —                                            |
| Contracts (`src/contracts`)     | types and pure helpers, no I/O                                     | components, site, app, hooks, theme                  | —                                            |
| Hooks (`src/ui/hooks`)          | client behavior; types from `src/contracts`; user mutations (POST) | `src/logic`, reading Data                            | —                                            |

Component caps in the Size column are the global ESLint `max-lines` limits
(blank lines and comments skipped). Calculator folder overrides are in
[eslint-size-limits.md](docs/standards/eslint-size-limits.md). The `page.tsx`
and `layout.tsx` limits are raw `wc -l` (see frontend `scan-red-flags.sh`).

### Data reads vs mutations (D4)

- **Reads:** Only `src/logic/**` loaders (and parsers they call) read
  `content/*.json` from disk and pass view models to `page.tsx`. Pages call one
  loader and render one template.
- **Mutations:** User commands (form POST, `fetch` to `/api/inquiry`, etc.)
  live in `src/ui/hooks/` (and thin `app/api/**/route.ts` handlers that delegate
  to Logic). Components and hooks must not load page data from JSON or APIs.

### Forbidden

- Bulgarian copy in `.tsx`. Copy lives in `content/*.json`.
- In **components:** `fs` / `node:fs`, direct `content/` imports, `process.env`,
  or any **page data** load (`fetch`/read of route JSON).
- In **hooks:** `fs`, `content/` imports, `process.env`, or loading page copy
  from JSON; **mutations** to APIs the user triggered are allowed.
- `*PageBody*` under `organisms/`.
- A new universal component with more than 5 props or variants before the
  third use.
- Barrel `index.ts` under components, and circular imports.
- An organism importing another organism.
- A molecule importing another molecule, including across molecule subfolders.
- A second copy of the `ServiceCardsGrid` card map inside an organism.

Only Logic (`src/logic`, typically `readContentJson`) reads files from disk or
imports JSON from `content/`. UI receives ready props from the page.

### When two blocks look alike

1. Same markup and the same job on a second use: one molecule, variants via
   props.
2. Same algorithm: `src/logic/shared/` or a pure helper in `src/contracts/`.
3. Same CSS: one selector group in `src/ui/CSS/site/`.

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
same folder trail under that slug when the route needs them.

## Rendering and CSP

Public HTML routes are **dynamically rendered** so each response can carry a
fresh CSP nonce from [`src/proxy.ts`](src/proxy.ts). That is intentional: static
CDN HTML caching is traded for a strict `script-src` that still lets Next.js
hydrate.

## Hero naming (home vs inner pages)

Two different organisms — names match their CSS and role:

| Name           | CSS          | Route                      | Role                                                                                                                                                                                                     |
| -------------- | ------------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Hero`**     | `.hero`      | `/` only                   | Full-bleed marketing block: photo, scrim, split title (`titleLead` + italic `titleItalic`), actions, side chip. Component: `src/ui/components/organisms/home/Hero.tsx`. Data: `content/home/` hero JSON. |
| **`PageHero`** | `.page-hero` | All other marketing routes | Compact title band: eyebrow, H1, lead via `SectionHeading`. Component: `src/ui/components/organisms/shared/PageHero.tsx`. Copy: per-route Data under `content/`, not home hero JSON.                     |

Do not reuse `Hero` on inner pages or `PageHero` on home. Keep the two organisms
separate by route.

## Logic modules

Roots use **`site/`**, **`shared/`**, and **`<slug>/`** under `src/logic/`.

| Area            | Modules                                                                                                        | Reads                                                      |
| --------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Shared JSON IO  | `readContentJson.ts`, `src/logic/shared/listProjectGalleryImages.ts`                                           | `content/`; `src/logic/shared/listProjectGalleryImages.ts` |
| Marketing pages | `load*Page.ts`, `parseHomeData.ts`, `parsePagesData.ts`, `assembleHomePageViewModel.ts`, `mapCatalogItems.ts`  | `content/{slug}/`, `content/site/`                         |
| Pricing catalog | `loadPriceListPage.ts`, `loadPricingCatalog.ts`, `listPublicCatalogBySection.ts`, `formatCatalogLaborPrice.ts` | `content/site/list-of-prices.json`, price-list copy        |
| Inquiry         | `processInquiry.ts`, `readPublicContact.ts`, `loadInquiryCalculatorAppend.ts`                                  | Messages and config from Data; sends via server            |
| Calculator      | `loadCalculatorPage.ts`, `buildFlowViewModel.ts`, `parseFlow.ts`, `loadBranchEstimateContext`                  | `content/calculator/`                                      |
| Site chrome     | `loadSiteChrome.ts`, `loadSiteMeta.ts`                                                                         | Navigation, footer, and document titles from Data          |

**Single price source:** `content/site/list-of-prices.json` is the only catalog
of unit prices. Logic loads it through `src/logic/shared/loadPricingCatalog.ts`.
The public price-list page («Цени») uses `loadPriceListPage`, which reads the
same JSON. All four calculator branches consume that catalog through Logic;
changing a price in this file changes it on the price-list page and in every
branch.

## Calculator (target state, migration in progress)

**Target routes (not necessarily fully implemented in code yet):**

| URL                     | Role                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `/calculator`           | Branch picker (hub).                                                                 |
| `/calculator/bathroom`  | Branch `bathroom` — own URL, shared stack.                                           |
| `/calculator/interior`  | Branch `interior`.                                                                   |
| `/calculator/exterior`  | Branch `exterior` (step 1 answer picks one of three variants; still **four** steps). |
| `/calculator/staircase` | Branch `staircase`.                                                                  |

Legacy `?category=` query redirects are replaced by these paths. Branch ids match
`BranchId` in contracts.

**Shared UI (all four branch routes):** same template structure, same components,
same **four** steps; only Data / view models differ.

| Block              | Level    | Notes                                                  |
| ------------------ | -------- | ------------------------------------------------------ |
| Header, footer     | organism | Site chrome via layout (not per-step).                 |
| Page hero          | organism | `PageHero` on hub and branches.                        |
| Questions («step») | organism | Back/Next live on the step, not in the header.         |
| Offer              | organism | Text block built from everything computed in the flow. |

**Step UI building blocks (molecules/atoms + hooks):** option buttons — single-
select (radio) or multi-select; standard; standard + price field; name-only (plus
price or comment); badge on button; «don't know» (next step, or in some flows
jump to last step). Steps may include number inputs multiplied by the price
shown on the button.

**Data:** branch flow copy under `content/calculator/*.json`; prices always from
`content/site/list-of-prices.json` (see above). Shared hooks under
`src/ui/hooks/calculator/`, Logic under `src/logic/calculator/`, contracts under
`src/contracts/calculator/`.

**Contacts hand-off (current code):** `calculatorHandoff` on `/contacts`;
`loadContactsHandoff`; `InquiryOfferSummary`; `useInquiryForm` posts to
`/api/inquiry` (mutation in a hook, not page loading).

## Data conventions

Services, projects, prices, and page copy change without a change to a button,
a card, or the header. Totals and validation are not written inside a
component. The price-list page reads the catalog through Logic.

- Paths and route map: `project.config.json` → `data.*`, `ui.routes`.
- **Content layout:** nine top-level folders only — `site/` plus the eight page
  slugs (`home`, `services`, `projects`, `price-list`, `calculator`, `about-us`,
  `contacts`, `privacy-policy`). Page-owned JSON under `content/<slug>/`.
- No duplicate copy in TypeScript under `src/app/` (Bulgarian user strings
  belong in JSON).
- `readContentJson` is imported only from Logic (`src/logic/**`), not from pages
  or components. Project gallery discovery also uses
  `src/logic/shared/listProjectGalleryImages.ts` (disk discovery for gallery
  slugs; see `content/projects/`).

## Config and checks

- **Paths:** `project.config.json` — single source for tooling
  (`dependency-cruiser`, Stylelint overrides, TSDoc roots).
- **Boundaries:** `pnpm cruise` / lint pipeline includes dependency-cruiser.
- **Docs ↔ code:** `@file` in source points at a standard doc; that doc’s
  `related:` lists the file (see `docs/standards/tsdoc.md`).

## Related documents

- `DESIGN-SYSTEM.md` — look and component inventory.
- `TREE.md` — folder responsibilities (routes: `project.config.json`).
- GitHub Issues — open product work;
  `docs/runbooks/add-marketing-page.md` — new route checklist.
- `docs/guides/agent-reference-ui-architecture.md` — UX and stack notes not
  repeated here.
- `.cursor/skills/frontend/SKILL.md` — atomic design authority.
