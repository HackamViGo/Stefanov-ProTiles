---
kind: standard
id: 2026-11-04-remaining-routes-from-pro
title: "Remaining marketing routes — PRO to Blueprint implementation plan"
status: in_progress
created: 2026-11-04
updated: 2026-11-06
owner: human
related:
  - ARCHITECTURE.md
  - UI-LOGIC-DATA.md
  - docs/plan/checklist.md
---

# Remaining marketing routes (PRO hooks → Blueprint) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the remaining public routes to match StefanovPRO (`chore/hooks-config-hardening`) while keeping **UI | Data | Logic** separate and enforced by `project.config.json` + dependency-cruiser.

**Architecture:** Copy **look** from PRO (`src/ui/styles/*`, markup classes). Move **copy and catalog rows** into `content/*.json`. Move **pricing, calculator flow, inquiry processing** into `src/site/*`. Each route’s `page.tsx` (≤60 lines) only calls one `load*Page()` (or mounts one client shell + logic hook) and renders a template or organisms. No duplicate TS “content” files under `src/app/`.

**Shared chrome (like PRO `layout.tsx`):** `SiteHeader` + `<main id="main">` + `SiteFooter` live once in the app shell, not inside every template. **`PageHero`** is a separate organism used on inner routes only (home keeps the full-bleed **`Hero`**). Navigation/footer copy comes from Logic via `loadSiteChrome()`; header resolves active link with `usePathname()` (PRO pattern) so pages do not pass `currentPath` for the bar.

**Tech Stack:** Next.js App Router, existing PRO site CSS in `src/theme/site/`, JSON under `content/`, Logic under `src/site/`, `readContentJson` + parsers, `pnpm lint` (eslint, stylelint, tsc, knip, jscpd, depcruise, check-tsdoc).

## Progress snapshot (2026-11-06)

| Phase / track                   | Status      | Notes                                                                                                                                                                                                                  |
| ------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** Chrome + PageHero         | Mostly done | `loadSiteChrome` → `src/site/chrome/`; layout shell; `SiteHeader` + `usePathname`; home template without chrome; `PageHero` at `organisms/shared/`; `.page-hero` lives in `sections.css` (no separate `page-hero.css`) |
| **1** Marketing pages           | **Done**    | `/services`, `/projects`, `/about-us`, `/privacy-policy` + loaders; heroes in `page-hero.json`                                                                                                                         |
| **2** Price list                | **Done**    | Catalog `content/list-of-prices.json`; page copy `pricing-page.json`; pricing logic + UI                                                                                                                               |
| **3** Contacts + inquiry        | **Done**    | `contacts.json`, `src/site/inquiry/*`, form UI, `api/inquiry/route.ts` — **no** `inquiry-url.ts` handoff yet                                                                                                           |
| **4** Calculator                | **Partial** | Bathroom only (`bathroom.json`, estimate + UI); other categories + individual estimate + inquiry link **open**                                                                                                         |
| **5** Cross-cutting             | Open        | No `src/site/seo/`; `/design` is home preview only; TREE/DESIGN-SYSTEM sync partial                                                                                                                                    |
| **Content localize** (parallel) | **Done**    | `pnpm audit:localize` + `pnpm test:audit` green; shell copy in `site-meta.json` + `chrome-ui.json`                                                                                                                     |

**Naming drift vs this doc body:** use `list-of-prices.json` (not `pricelist.json`), `pricing-page.json` (not `price-list-page.json`), `loadSiteChrome` under `src/site/chrome/`.

## Global Constraints

- All project files in **English** (code, comments, docs); user-facing copy stays **Bulgarian** in JSON.
- Routes use **English paths** from `project.config.json` (`/services`, `/price-list`, `/calculator`, …), not PRO’s `/uslugi`, `/ceni`, `/kalkulator`.
- **Pages** may import: `pages`, `templates`, `theme`, `logic` — **not** `content/` paths as modules.
- **Logic** may import: `logic`, `data` (via `readContentJson` only in `src/site/shared/`).
- **UI** below page does not import Logic or read Data.
- Reuse home pattern: `loadHomePage` → mirror as `loadServicesPage`, `loadPriceListPage`, etc.
- Do not port PRO’s `src/features/*` or `src/app/kalkulator/*` folder structure verbatim; **re-home** into Blueprint columns.

## PRO → Blueprint route map

| PRO (hooks)       | Blueprint route   | PRO page role                          | Status                 |
| ----------------- | ----------------- | -------------------------------------- | ---------------------- |
| `/` (home)        | `/`               | Marketing sections                     | **Done**               |
| `uslugi`          | `/services`       | PageHero + services grid               | **Done**               |
| `proekti`         | `/projects`       | PageHero + empty note                  | **Done**               |
| `ceni`            | `/price-list`     | PageHero + catalog + mid/bottom CTA    | **Done**               |
| `za-nas`          | `/about-us`       | PageHero + articles                    | **Done**               |
| `kontakti`        | `/contacts`       | PageHero + contact + inquiry form      | **Done**               |
| `kalkulator`      | `/calculator`     | PageHero + multi-step client workspace | **Partial** (bathroom) |
| —                 | `/privacy-policy` | Legal copy (TREE; no PRO page yet)     | **Done**               |
| `design-system/*` | `/design`         | Dev previews only                      | **Partial** (home)     |

## Target file layout (incremental)

```
content/
  page-hero.json                # shared inner-page heroes + notes (or split per route)
  about.json
  contacts.json
  price-list-page.json          # hero, silicone note, CTA copy
  calculator/                   # flow copy + step labels (already in project.config)
  pricelist.json                # exists — single catalog source for list + calculator

src/site/
  shared/readContentJson.ts     # exists
  marketing/
    loadSiteChrome.ts           # navigation + footer copy for every route
    loadHomePage.ts             # exists — page body only (no header/footer)
    loadServicesPage.ts
    loadProjectsPage.ts
    loadAboutPage.ts
    parsePageCopy.ts            # optional shared hero parser
  pricing/
    loadPricingCatalog.ts       # read + validate pricelist.json
    listPublicCatalogBySection.ts
    formatCatalogLaborPrice.ts
    loadPriceListPage.ts
  calculator/                   # port from PRO features/pricing/calculator-flow + estimates
  inquiry/                      # port from PRO features/inquiry

src/components/
  organisms/PageHero.tsx        # inner pages — section.page-hero + SectionHeading
  organisms/SiteHeader.tsx      # exists — refactor: usePathname, nav from props or context
  organisms/SiteFooter.tsx      # exists
  organisms/SiteChrome.tsx      # optional wrapper: header + main slot + footer (if not inlined in layout)
  templates/HomeTemplate.tsx    # refactor: drop header/footer; only home sections
  organisms/PriceCatalogSection.tsx
  organisms/PriceListCta.tsx
  organisms/ContactLayout.tsx   # client form + details
  templates/ServicesPageTemplate.tsx   # only if page would exceed 60 lines
  ...

src/theme/site/
  page-hero.css                 # extract from PRO sections.css
  price-catalog.css
  contact.css                   # contact-layout, form chrome from PRO

src/app/
  layout.tsx                    # shell: SiteHeader, main#main, SiteFooter + loadSiteChrome()
  services/page.tsx
  projects/page.tsx
  ...
  api/inquiry/route.ts          # thin door → site/inquiry
```

Update `project.config.json` `data.*` keys when new JSON files are added. Keep `.dependency-cruiser.mjs` reading paths only from that file.

---

## Site chrome and PageHero (all routes)

PRO puts **`Header`** and **`Footer`** in [`src/app/layout.tsx`](src/app/layout.tsx) once; each route only adds content inside `<main id="main">`. Inner routes use **`PageHero`**; home uses **`Hero`** (marketing), not PageHero.

```mermaid
flowchart TB
    subgraph ui [UI]
        layout["app/layout.tsx"]
        header["SiteHeader organism"]
        main["main#main"]
        footer["SiteFooter organism"]
        pageHero["PageHero organism"]
        pageBody["route-specific sections"]
        homeHero["Hero organism home only"]
    end
    subgraph logic [Logic]
        loadChrome["loadSiteChrome()"]
        loadRoute["loadServicesPage() etc."]
    end
    subgraph data [Data]
        nav["navigation.json"]
        footerCopy["home-hero.json footer or site.json"]
    end
    nav --> loadChrome
    footerCopy --> loadChrome
    loadChrome --> layout
    layout --> header
    layout --> main
    layout --> footer
    loadRoute --> pageBody
    pageHero --> main
    pageBody --> main
    homeHero --> main
```

| Piece          | Role                                | Where                                  |
| -------------- | ----------------------------------- | -------------------------------------- |
| **SiteHeader** | Global nav, theme, contact CTA      | `layout.tsx` (every page)              |
| **SiteFooter** | Brand, links, copyright             | `layout.tsx` (every page)              |
| **PageHero**   | Eyebrow + H1 + lead for inner pages | Each inner `page.tsx` or thin template |
| **Hero**       | Full-bleed home hero                | Home only (`HomeTemplate`)             |

**Data | Logic | UI**

- **Data:** `content/navigation.json` + footer fields in `content/footer.json` (home marketing copy in `content/home-hero.json`).
- **Logic:** `loadSiteChrome()` returns `{ header: { links, contactLabel, contactHref }, footer: { sentence, links, year } }` — same shape `HomeTemplate` uses today for those slots.
- **UI:** Layout is a server component that calls `loadSiteChrome()` and renders header/footer organisms. Refactor **`SiteHeader`** to derive `currentPath` with `usePathname()` so inner pages do not duplicate chrome loading.

**Home refactor:** Remove `SiteHeader` / `SiteFooter` from [`HomeTemplate.tsx`](src/components/templates/HomeTemplate.tsx); home `page.tsx` renders template body inside global `main` (layout already wrapped chrome).

---

## Phase 0 — Shared site chrome + PageHero (unblocks all routes)

**Reference in PRO:** `src/app/layout.tsx`, `src/ui/page-hero.tsx`, `src/ui/styles/sections.css` (`.page-hero`, `.section--compact`), `src/ui/pricing/price-catalog.tsx`, kontakti layout styles.

### Task 0.1: `loadSiteChrome()` + layout shell

- [x] Add [`src/site/chrome/loadSiteChrome.ts`](src/site/chrome/loadSiteChrome.ts): read `navigation.json` + footer copy; reuse parsers from home where possible.
- [x] Update [`src/app/layout.tsx`](src/app/layout.tsx): skip link, `SiteHeader`, `<main id="main">{children}</main>`, `SiteFooter` (match PRO structure).
- [x] Refactor [`SiteHeader`](src/components/organisms/layout/SiteHeader.tsx): `usePathname()` for active nav (drop required `currentPath` prop or make optional).
- [x] Refactor [`HomeTemplate`](src/components/templates/HomePageTemplate.tsx) + [`loadHomePage`](src/site/marketing/loadHomePage.ts): remove header/footer from view model and template.
- [ ] Register files in `UI-LOGIC-DATA.md` / TSDoc related.

**Verify:** Home and `/design` still correct; depcruise — layout may import Logic; templates still do not.

### Task 0.2: PageHero organism + CSS

- [x] Copy `.page-hero` rules from PRO `sections.css` — **implemented in** [`src/theme/site/sections.css`](src/theme/site/sections.css) (no standalone `page-hero.css`).
- [x] Add `PageHero` organism: `section.page-hero` + `Container` + existing `SectionHeading` (same as PRO).
- [ ] Document in `DESIGN-SYSTEM.md` related list; TSDoc `@file` back-links.

**Verify:** `pnpm lint`; use PageHero on one stub inner route or `/design/services` preview.

### Task 0.3: Inner page pattern (document in plan)

- [x] Standard shape: `export default function XPage() { const body = loadXPage(); return (<> <PageHero ... /> {sections} </>); }` — chrome not repeated.
- [x] Remove obsolete Phase 0.2 text about per-page chrome loading.

**Verify:** No duplicate header/footer in any template except optional dev previews.

---

## Phase 1 — Simple marketing pages (Data + Logic + thin page)

**Reference PRO pages:** `uslugi`, `proekti`, `za-nas` (static JSX today; Blueprint moves strings to JSON).

### Task 1.1: Data

- [x] Add `content/page-hero.json` (or per-file) with hero eyebrow/title/lead for: services, projects, about-us, privacy-policy.
- [x] Extend `content/projects.json` if needed for empty-state message (already partially used on home).
- [x] Add `content/about.json` with article bodies matching PRO `za-nas/page.tsx`.
- [x] Register paths in `project.config.json` and `UI-LOGIC-DATA.md` related.

### Task 1.2: Logic loaders

- [x] `loadServicesPage()` — `services.json` + hero copy; map to grid items (reuse mapping helpers from `assembleHomePageViewModel` / extract `mapCatalogItems` to shared marketing helper to avoid duplication; jscpd-friendly).
- [x] `loadProjectsPage()` — projects + empty note.
- [x] `loadAboutPage()` — about articles + optional legal note block.

**Verify:** unit-free; `pnpm lint` + depcruise; no UI imports in `src/site/marketing/*`.

### Task 1.3: UI + pages

- [x] `src/app/services/page.tsx`: metadata + `<PageHero />` + `<ServicesGrid />` or grid-only section (PRO uses grid without duplicate home heading — use hero copy from Data, not home section labels).
- [x] `src/app/projects/page.tsx`: PageHero + `NotePanel`.
- [x] `src/app/about-us/page.tsx`: PageHero + semantic articles (`.legal-note` styles from PRO).
- [x] `src/app/privacy-policy/page.tsx`: PageHero + prose from Data.

**Verify:** Side-by-side with PRO Netlify; `pnpm lint`.

### Task 1.4: Commit

- [x] One commit: “Add services, projects, about, privacy routes via content and site/marketing loaders.”

---

## Phase 2 — Price list (`/price-list`)

**Reference PRO:** `ceni/page.tsx`, `@features/pricing/catalog-sections`, `@features/pricing/format-display`, `@features/pricing/load-catalog`, UI `PriceCatalogSection`.

### Task 2.1: Pricing Logic (no React)

- [x] Create `src/site/pricing/` modules that read **`content/list-of-prices.json`** (PRO catalog schema: `tariffVersion`, `items[]`, `section`, `visibility`, `laborPriceKind`, `amountMinor`).
- [x] Port behavior: `listPublicCatalogBySection`, `formatCatalogLaborPrice`, section order/labels BG — from PRO `catalog-sections.ts` + `format-display.ts`, adapted to Blueprint types and `readContentJson`.
- [x] `loadPriceListPage()` returns `{ hero, siliconeNote, sections, tariffVersion, calculatorCta }`.

### Task 2.2: UI

- [x] Port PRO markup/CSS: `.price-catalog`, `.price-catalog-cta`, `PriceCatalogSection` organism.
- [x] Insert mid-list CTA after `preparation` section (same as PRO `flatMap` behavior).
- [x] `src/app/price-list/page.tsx`: `loadPriceListPage()` + render.

**Verify:** Tariff version in hero matches JSON; public-only rows; calculator CTA links to `/calculator`; depcruise + lint.

### Task 2.3: Commit

- [x] “Add price list page with catalog logic over content/list-of-prices.json.”

---

## Phase 3 — Contacts + inquiry (`/contacts`, API door)

**Reference PRO:** `kontakti/page.tsx`, `contact-details.tsx`, `inquiry-form.tsx`, `use-inquiry-form.ts`, `@features/inquiry/process-inquiry`, `api/inquiry/route.ts`.

### Task 3.1: Data

- [x] `content/contacts.json` — hero, form labels, validation messages (mirror PRO `@features/inquiry/messages` where user-facing), public email/phone placeholders.

### Task 3.2: Inquiry Logic

- [x] Port `src/site/inquiry/`: validation schema, `processInquiry` (email formatting, attachment verification) from PRO `features/inquiry/*` — **no React**.
- [ ] Optional: calculation attachment parsing lives in `src/site/pricing/inquiry-url.ts` (PRO `inquiry-url.ts`) for post-calculator handoff.

### Task 3.3: UI

- [x] Client organisms: `ContactDetails`, `InquiryForm` using PRO classes (`.contact-layout`, form controls). Atoms/molecules for inputs — prefer PRO control CSS ported to `src/theme/site/forms.css` before importing huge PRO control tree.
- [x] `src/app/contacts/page.tsx`: server loader + client form island.
- [x] `src/app/api/inquiry/route.ts`: parse request → call `processInquiry` only.

**Verify:** depcruise — Logic no React; API route no business rules inline; lint.

### Task 3.4: Commit

- [x] “Add contacts page and inquiry API wired to site/inquiry logic.”

---

## Phase 4 — Calculator (`/calculator`) — split into sub-phases

PRO bundles **~80+ files** under `src/app/kalkulator` and `src/features/pricing/calculator-flow`. Do **not** one-shot port.

**Reference:** `kalkulator/page.tsx`, `pricing-calculator-client.tsx`, `features/pricing/calculate-*`, `calculator-flow/*`, `content/calculator/*.json` (to author in Blueprint).

### Task 4.1: Data foundation

- [x] Author `content/calculator/bathroom.json` (step titles, help text, flags — not prices; prices stay in `list-of-prices.json`).
- [ ] Author `interior.json`, `exterior.json`, `staircase.json`.
- [ ] Document schema in `UI-LOGIC-DATA.md`.

### Task 4.2: Core calculator Logic (tests first if adding vitest later; until then lint + manual)

- [x] Port estimate engines: `calculateBathroomEstimate` into `src/site/calculator/` using catalog loader from Phase 2.
- [ ] Port `calculateIndividualEstimate`, `calculatePricingEstimate`.
- [x] Port bathroom flow (`parseBathroomFlow`, step navigation, validation) — pure functions, no DOM.
- [ ] Export narrow public API: e.g. `createCalculatorSession()`, `applyStep()`, `getEstimateSummary()` (optional consolidation).

### Task 4.3: Calculator UI (client)

- [x] Port PRO workspace shell: `CalculatorWorkspace`, category picker, bathroom step panels — organisms + hooks (other categories disabled until Data exists).
- [x] `src/app/calculator/page.tsx`: loader + client workspace.

### Task 4.4: Inquiry handoff

- [ ] “Send to contacts” link with serialized estimate (PRO search param) using `src/site/pricing/inquiry-url.ts`.

**Verify:** End-to-end on one category (bathroom) before interior/exterior/stairs; `pnpm lint`; depcruise; no duplicate catalog parsing in UI.

### Task 4.5: Commits

- [x] Bathroom MVP commits on branch (logic + UI); remaining categories **open**.

---

## Phase 5 — Cross-cutting

### Task 5.1: Metadata & SEO (optional, after pages work)

- [ ] PRO uses `@features/seo` (`buildPageMetadata`, `RouteStructuredData`). Blueprint can add `src/site/seo/` reading route ids from `project.config.json` — Logic/Data only, pages call `buildMetadata('services')`.

### Task 5.2: Docs & config sync

- [ ] Update `TREE.md`, `DESIGN-SYSTEM.md`, `project.config.json` routes (already listed — mark implemented).
- [ ] Remove knip ignores for `calculator/index.ts` and `inquiry/index.ts` once referenced.

### Task 5.3: `/design` dev previews

- [ ] Mirror PRO `design-system/site` optional: subroutes under `src/app/design/*` for each template — dev-only, same loaders as production pages.

---

## Testing checklist (every phase)

- [x] `npm run check` / `pnpm lint` green on branch (last verified 2026-11-06).
- [x] `pnpm audit:localize` + `pnpm test:audit` green (content architecture).
- [ ] `pnpm cruise` — re-run before merge if config changed.
- [ ] Visual spot-check against [stefanovpro.netlify.app](https://stefanovpro.netlify.app/) for the route in scope.
- [x] No user copy duplicated in TS under `src/app/` (audit enforces; metadata from `site-meta.json`).

## Risk notes

| Risk                                      | Mitigation                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Calculator size                           | Port Logic first with PRO fixtures; one category at a time                      |
| PRO control library size                  | Port CSS + minimal molecules; don’t copy entire `src/ui/controls` unless needed |
| `pricelist.json` drift from PRO           | Diff against PRO catalog export on same `tariffVersion`                         |
| Page >60 lines                            | Templates + single loader return type inferred at page                          |
| Duplicate mappers (home vs services grid) | Shared `src/site/marketing/mapServiceItems.ts`                                  |

## Recommended execution order

1. Phase 0 → Phase 1 (quick wins, validates pattern)
2. Phase 2 (unblocks calculator catalog lookups)
3. Phase 3 (inquiry before calculator handoff)
4. Phase 4 bathroom-only MVP → remaining categories
5. Phase 5

---

## What we explicitly do not do in this plan

- Port PRO `src/app/design-system/**` kit demos into production routes.
- Merge Logic into `page.tsx` like PRO’s calculator page does today.
- Add Bulgarian URL slugs unless product owner changes `project.config.json` routes.
- Push to remote unless asked.
