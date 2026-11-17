---
kind: runbook
id: add-marketing-page
title: "Add a new marketing page"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
related:
  - ../templates/runbook.md
  - ../standards/contributing.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../../ARCHITECTURE.md
  - ../../TREE.md
---

## Add a new marketing page

One new public App Router page that follows the Data → Logic → Template → Page
pattern. Folder placement for Logic and UI:
[ADR-0003](../decisions/ADR-0003-src-layer-architecture.md) (`site/` vs
`shared/` vs `<slug>/`).

## When

You need a new URL in the marketing site (not an API route).

## Prerequisites

- Route path chosen (kebab-case folder under `src/app/`, e.g. `/warranty` →
  `src/app/warranty/page.tsx`).
- Copy available or stubbed in JSON under `content/<slug>/` (nine-folder layout
  per [ADR-0002](../decisions/ADR-0002-content-layer-folder-layout.md)).
- You know whether the page uses **`PageHero`** (typical) or a custom layout
  (e.g. home uses `Hero` only on `/`).

## Steps

### 1. Register the route (canonical slug lists)

A new **top-level** public slug must touch every shared registry in one change
(see `tests/gates/pathListDrift.test.ts`):

1. [`scripts/architecture/pageSlugs.ts`](../../scripts/architecture/pageSlugs.ts)
   — append to `PAGE_SLUGS`.
2. [`tests/logic/content/contentLayoutContract.ts`](../../tests/logic/content/contentLayoutContract.ts)
   — add `content/<slug>/` to `CONTENT_TOP_DIRS`, required JSON to
   `EXPECTED_JSON_PATHS`, and any `data` key in `PROJECT_CONFIG_CONTENT_PATHS`.
3. [`project.config.json`](../../project.config.json) — add
   `ui.routes["/<path>"]` → `src/app/<path>/page.tsx` (use `"/"` only for
   `home`).
4. A tenth top-level folder under `content/` requires an architecture decision
   per [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md) consequences.

### 2. Data (`content/`)

At minimum for a standard inner page:

1. Add hero copy (under the owning route folder or shared hero index per
   ADR-0002).
2. Add a **`documentTitles`** entry in
   [`content/site/site-meta.json`](../../content/site/site-meta.json) (Bulgarian
   tab title).
3. If the page should appear in the header, add a link in
   [`content/site/navigation.json`](../../content/site/navigation.json).
4. Add route-specific JSON under `content/<slug>/` if the body is more than a
   hero — follow shapes used on similar routes.

Run `pnpm run audit:localize -- --scope=<slug>` after JSON edits when possible.

### 3. Contracts (`src/contracts/`)

- Extend **`SiteDocumentTitleKey`** in
  [`src/contracts/site/siteMeta.ts`](../../src/contracts/site/siteMeta.ts).
- Add or extend a page view-model type under `src/contracts/<slug>/` (placement
  gate allows only `site/` and page slugs — not `contracts/shared/`).
- Keep contracts free of React and Logic imports (enforced by ESLint).

### 4. Logic (`src/logic/`)

1. Add a parser under the owning slug folder if you introduced new JSON
   (`parseWarrantyData.ts` or similar).
2. Add **`loadWarrantyPage()`** (name pattern: `load<Route>Page`) that:
   - Calls `readContentJson` only inside `src/logic/**`.
   - Validates with parsers.
   - Returns the contract view model.
3. Register the document title key in the site-meta parser
   (`DOCUMENT_TITLE_KEYS`) and in `content/site/site-meta.json`.

Examples: [`parseSiteMeta.ts`](../../src/logic/site/parseSiteMeta.ts),
[`loadAboutUsPage.ts`](../../src/logic/about-us/loadAboutUsPage.ts).

Wire the loader in
[`scripts/content-audit/smokeSiteLoaders.ts`](../../scripts/content-audit/smokeSiteLoaders.ts)
and extend [`routeScope.ts`](../../scripts/content-audit/routeScope.ts) if you
use scoped localize audits.

### 5. UI

1. **Organisms** under `src/ui/components/organisms/<slug>/` or `shared/` for
   page sections.
2. **`WarrantyPageTemplate`** under `src/ui/components/templates/<slug>/` —
   arranges organisms; no `load*` calls; no Bulgarian literals.
3. **`src/app/warranty/page.tsx`** — target ≤ ~60 lines:
   - `generateMetadata()` → `loadDocumentTitle("<slug>")` (see
     [`about-us/page.tsx`](../../src/app/about-us/page.tsx)).
   - Default export renders `<WarrantyPageTemplate {...loadWarrantyPage()} />`.

### 6. Styles (if needed)

Add or extend CSS under `src/ui/CSS/site/` and import styles from
[`src/ui/CSS/globals.css`](../../src/ui/CSS/globals.css) (pulled in by
[`src/app/layout.tsx`](../../src/app/layout.tsx)).

### 7. Verify

```bash
pnpm run check
```

Manually open the new URL in `pnpm dev`.

Update [DESIGN-SYSTEM.md](../../DESIGN-SYSTEM.md) / [TREE.md](../../TREE.md)
when the page is part of the public route list.

## Done when

- The route appears in `project.config.json` and loads without parser errors.
- `pnpm run check` passes.
- Navigation and `site-meta` titles match the new page if it is public.
- Copy lives in `content/`, not in components.

## Reference implementation

**About us:** `loadAboutUsPage` in `src/logic/about-us/` +
`AboutUsPageTemplate` + `AboutUsPageViewModel` + `src/app/about-us/page.tsx` +
hero and body JSON under `content/about-us/`.
