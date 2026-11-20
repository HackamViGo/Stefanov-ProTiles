---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: active
created: 2026-11-04
updated: 2026-11-20
audit_commit: d1d75018301093c0225c9f8ec25e62aebe2fe592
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
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/decisions/ADR-0003-src-layer-architecture.md
  - docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md
  - .dependency-cruiser.cjs
  - src/app/layout.tsx
  - src/ui/components/templates/site/SiteShellTemplate.tsx
  - src/logic/site/loadSiteChrome.ts
---

## Agent source of truth (audit)

Full findings register and logs:
`/devtools/Projects/review-artifacts/audit-20261120/` (outside repo; sha256 at
end of audit report).

### 1. Purpose

Read this file **before** layer or import work; update **CURRENT STATE** and
**STEP LOG** after each refactor step. Never delete **TARGET STATE** without the
owner. Narrative sections below remain canonical for behavior; measured deltas
live in §3.

### 2. Target state

- **Columns:** Data (`content/`) → Logic (`src/logic/`) → Contracts
  (`src/contracts/`) → UI (`src/app/`, `src/ui/**`). UI does not import Logic;
  Logic does not import React/UI.
- **UI levels:** atom → molecule → organism → template → page; imports only
  downward; no organism→organism, no molecule→molecule, no barrels.
- **Reuse:** second similar markup → one molecule with props; shared algorithm →
  `logic/shared` or `contracts/`; shared CSS → `src/ui/CSS/site/` (one selector
  group).
- **New shared unit:** search jscpd/knip and existing components first; lowest
  layer that fits; composition over giant variant props.
- **Limits:** ESLint `max-lines` (and calculator overrides per
  [eslint-size-limits.md](docs/standards/eslint-size-limits.md)) — adjust only
  after owner **ДА**; jscpd contract is `minTokens: 60` today (tighten to 30 only
  with owner **ДА** + contract test update).
- **Gates:** `pnpm run check` (tier 2) on commit/push via `.husky/`; off limits
  for agents: hook trees, gate configs, `package.json`, lockfile,
  `project.config.json`, `.jscpd.json`, CI workflows, `tests/gates/**`.
- **Commits:** conventional types via `commitlint.config.mjs` (`style` not
  allowed).

### 3. Current state (2026-11-20, `d1d7501`)

| Measure                                 | Value                                                                                                                                                | Evidence                                             |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Branch at audit                         | `work/audit-20261120` from `d1d7501` (local `REFACTOR` at same HEAD)                                                                                 | `git rev-parse HEAD`                                 |
| `pnpm run check` (tier 2)               | exit **0**                                                                                                                                           | `review-artifacts/audit-20261120/check-baseline.log` |
| jscpd `3/60` (repo config)              | **0** clones, **492** files                                                                                                                          | `pnpm run lint:dup`                                  |
| jscpd `3/30` (CLI override)             | **232** clones, **1571** dup lines (**3.50%**)                                                                                                       | `jscpd-30/jscpd-report.json`, `clone-register.csv`   |
| jscpd clones by area @ 3/30             | tests **87**, scripts **45**, CSS **45**, src non-UI **21**, `.cursor` **10**, UI molecules **6**, organisms **3**, templates **3**, UI other **12** | `clone-counts.json`                                  |
| UI component files                      | atoms **13**, molecules **38**, organisms **23**, templates **11**                                                                                   | `find src/ui/components`                             |
| Vitest                                  | **507** tests, **0** failed                                                                                                                          | `vitest-baseline.json`                               |
| Assertions (APPROXIMATE)                | **951** `expect(`, **460** `it`/`test`                                                                                                               | `assertions-baseline.json`                           |
| Knip / css-unused / design-tokens audit | **0** findings                                                                                                                                       | gate logs in artifacts                               |
| Atoms over 60 lines (`wc -l`)           | **Button 65**, **ThemeMenuIcon 65**, **AboutUsStandardIcon 62**                                                                                      | **GAP** F-006                                        |
| Molecules over 100 lines                | e.g. **QuantityCard 198**, **CalculatorStep 149**, **ThemeMenu 112**                                                                                 | **GAP** F-005                                        |
| Largest CSS sheets                      | `calculator.css` **886**, `sections.css` **856**, `gallery.css` **403**                                                                              | `wc -l src/ui/CSS/**`                                |

### 4. Open decisions and conflicts

| Id     | Topic                                                            | Options                                                                        |
| ------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| OD-001 | Lower jscpd `minTokens` **60 → 30** in `.jscpd.json`             | Owner **ДА** + fix ~232 clones in scope first or accept gate failure           |
| OD-002 | Raise/lower ESLint line caps per folder                          | Owner **ДА** per [eslint-size-limits.md](docs/standards/eslint-size-limits.md) |
| OD-003 | `.cursor/hooks/**` clone register                                | OFF-LIMITS for agents; dedupe is owner/hooks policy                            |
| OD-004 | Agent read block on `package.json` / `git config core.hooksPath` | Owner paste or unblock for future audits                                       |

Conflicts (Stage 1): see artifacts `stage1-rules.md` list **B**.

### 5. Step log

| Step  | Date       | Commit | Change                           | Before → after                             | Verified                                    |
| ----- | ---------- | ------ | -------------------------------- | ------------------------------------------ | ------------------------------------------- |
| S-000 | 2026-11-20 | (none) | Read-only audit; SoT doc refresh | jscpd 3/30: **232** clones; check **pass** | `pnpm run check`, jscpd, vitest → artifacts |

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
arranges organisms; it does not call Logic or read Data. There is no generic
Card atom. Cards are molecules or sections built from molecules.

### Imports and size

| Layer                           | May import                                                         | May not import                                       | Size                                       |
| ------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------ |
| Atom                            | no other component                                                 | molecule, organism, template, `src/logic`, `src/app` | 60 lines                                   |
| Molecule                        | atoms (local `useState` is fine)                                   | organism, template, `src/logic`, `src/app`           | 100 lines                                  |
| Organism                        | atoms, molecules, `src/ui/hooks`                                   | other organisms, template, `src/logic`, `src/app`    | 160 lines                                  |
| Template                        | atoms, molecules, organisms                                        | `src/logic`, `src/app`, any hook or state            | 80 lines                                   |
| Page (`page.tsx`, `layout.tsx`) | templates, loaders from `src/logic`                                | atoms, molecules, organisms                          | `page.tsx` 25 lines, `layout.tsx` 40 lines |
| Logic (`src/logic`)             | `content/`, `fs`, other `src/logic/**`, types from `src/contracts` | React, components, hooks, theme, `src/app`           | —                                          |
| Data (`content/`)               | text, numbers, URLs                                                | logic, JSX                                           | —                                          |
| Contracts (`src/contracts`)     | types and pure helpers, no I/O                                     | components, site, app, hooks, theme                  | —                                          |
| Hooks (`src/ui/hooks`)          | client behavior; types from `src/contracts`                        | `src/logic`, reading Data                            | —                                          |

Component caps in the Size column are the global ESLint `max-lines` limits
(blank lines and comments skipped). Calculator folder overrides are in
[eslint-size-limits.md](docs/standards/eslint-size-limits.md). The `page.tsx`
and `layout.tsx` limits are raw `wc -l`.

### Forbidden

- Bulgarian copy in `.tsx`. Copy lives in `content/*.json`.
- In components or hooks: `fs` / `node:fs`, direct `content/` imports,
  `process.env`, data `fetch`.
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

| Area            | Modules                                                                                                        | Reads                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Shared JSON IO  | `readContentJson.ts`, `listProjectGalleryImages.ts`                                                            | `content/` and `public/media/projects/`             |
| Marketing pages | `load*Page.ts`, `parseHomeData.ts`, `parsePagesData.ts`, `assembleHomePageViewModel.ts`, `mapCatalogItems.ts`  | `content/{slug}/`, `content/site/`                  |
| Pricing catalog | `loadPriceListPage.ts`, `loadPricingCatalog.ts`, `listPublicCatalogBySection.ts`, `formatCatalogLaborPrice.ts` | `content/site/list-of-prices.json`, price-list copy |
| Inquiry         | `processInquiry.ts`, `readPublicContact.ts`, `loadInquiryCalculatorAppend.ts`                                  | Messages and config from Data; sends via server     |
| Calculator      | `loadCalculatorPage.ts`, `buildFlowViewModel.ts`, `parseFlow.ts`, `loadBranchEstimateContext`                  | `content/calculator/`                               |
| Site chrome     | `loadSiteChrome.ts`, `loadSiteMeta.ts`                                                                         | Navigation, footer, and document titles from Data   |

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

### Estimate hand-off onto contacts

- `src/contracts/calculator/` holds flow shapes, pure `estimateFlow`, and view
  models. UI imports those types, not Logic.
- `loadBranchEstimateContext` shares catalog and flow loading between
  `recomputeEstimate` and `loadContactsHandoff`.
- `calculatorHandoff` reads query params on `/contacts`. Logic recomputes the
  estimate on POST and appends trusted lines. `loadContactsPage` calls
  `loadContactsHandoff`, which shows `InquiryOfferSummary` beside the form.
  Invalid params fall back to the plain form.
- `priceLabelBg` is the line total only. When the catalog row has a unit
  price, `noteBg` shows `quantity × unit price` using `quantityTimesSeparator`
  from `content/site/pricing-display-labels.json`.
- The final screen uses `useMediaQuery` at `(min-width: 1024px)`: static line
  groups on desktop, collapsed accordions on mobile
  (`calculatorFinalOfferPanel.tsx`, `groupLayout` / `accordionOpen`). Copy key
  `finalLayout` lives in `content/calculator/calculator-page.json`.

Channel URLs for that screen:
[calculator-contact-channels.md](docs/reference/calculator-contact-channels.md).

## Data conventions

Services, projects, prices, and page copy change without a change to a button,
a card, or the header. Totals and validation are not written inside a
component. The price-list page reads the catalog through Logic.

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

## Related documents

- `DESIGN-SYSTEM.md` — look and component inventory.
- `TREE.md` — folder responsibilities (routes: `project.config.json`).
- `docs/plan/product-backlog.md` — open product work;
  `docs/runbooks/add-marketing-page.md` — new route checklist.
- `docs/guides/agent-reference-ui-architecture.md` — UX, cache, and stack notes
  that are not repeated here.
