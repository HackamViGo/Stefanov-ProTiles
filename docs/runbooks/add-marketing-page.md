---
kind: runbook
id: add-marketing-page
title: "Add a new marketing page"
status: draft
created: 2026-11-07
updated: 2026-11-10
owner: human
related:
  - ../templates/runbook.md
  - ../standards/contributing.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../../ARCHITECTURE.md
  - ../../TREE.md
---

# Add a new marketing page

One new public App Router page that follows the Data → Logic → Template → Page pattern. Folder placement for Logic and UI: [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md) (`site/` vs `shared/` vs `<slug>/`).

**Pre-migration:** the repo may still use `src/site/`, `src/components/`, and `src/hooks/` instead of `src/logic/` and `src/ui/` until refactor phases land. Steps below name the **target** paths first.

## When

You need a new URL in the marketing site (not an API route or a dev-only preview).

## Prerequisites

- Route path chosen (kebab-case folder under `src/app/`, e.g. `/warranty` → `src/app/warranty/page.tsx`).
- Copy available or stubbed in JSON under `content/<slug>/` (nine-folder layout per [ADR-0002](../decisions/ADR-0002-content-layer-folder-layout.md)).
- You know whether the page uses **`PageHero`** (typical) or a custom layout (e.g. home uses `Hero` only on `/`).

## Steps

### 1. Register the route

In [`project.config.json`](../../project.config.json):

- Add `ui.routes["/<path>"]` → `src/app/<path>/page.tsx`.
- Add any new content paths under `data` if this page has dedicated JSON files.

### 2. Data (`content/`)

At minimum for a standard inner page:

1. Add hero copy (under the owning route folder or shared hero index per ADR-0002).
2. Add a **`documentTitles`** entry in [`content/site/site-meta.json`](../../content/site/site-meta.json) (Bulgarian tab title).
3. If the page should appear in the header, add a link in [`content/site/navigation.json`](../../content/site/navigation.json).
4. Add route-specific JSON under `content/<slug>/` if the body is more than a hero — follow shapes used on similar routes.

Run `pnpm audit:localize -- --scope=<slug>` after JSON edits when possible.

### 3. Contracts (`src/contracts/`)

- Extend **`SiteDocumentTitleKey`** in the sitewide contract module (target: `src/contracts/site/`; may still live at repo root of `contracts/` pre-migration).
- Add or extend a page view-model type under `src/contracts/<slug>/` (or `shared/` if multiple routes share it).
- Keep contracts free of React and Logic imports (enforced by ESLint).

### 4. Logic (`src/logic/`)

1. Add a parser under the owning slug folder if you introduced new JSON (`parseWarrantyData.ts` or similar).
2. Add **`loadWarrantyPage()`** (name pattern: `load<Route>Page`) that:
   - Calls `readContentJson` only inside `src/logic/**` (pre-migration: `src/site/**`).
   - Validates with parsers.
   - Returns the contract view model.
3. Register the document title key in the site-meta parser (`DOCUMENT_TITLE_KEYS`) and in `site-meta.json`.

Pre-migration examples: [`parseSiteMeta.ts`](../../src/site/chrome/parseSiteMeta.ts), loaders under `src/site/marketing/`.

Wire the loader in [`scripts/content-audit/smokeSiteLoaders.ts`](../../scripts/content-audit/smokeSiteLoaders.ts) and extend [`routeScope.ts`](../../scripts/content-audit/routeScope.ts) if you use scoped localize audits.

### 5. UI

1. **Organisms** under `src/ui/components/organisms/<slug>/` or `shared/` for page sections (pre-migration: `src/components/organisms/`).
2. **`WarrantyPageTemplate`** under `src/ui/components/templates/<slug>/` — arranges organisms; no `load*` calls; no Bulgarian literals (pre-migration: `src/components/templates/`).
3. **`src/app/warranty/page.tsx`** — target ≤ ~60 lines:
   - `generateMetadata()` → `loadDocumentTitle("<slug>")` (see [`about-us/page.tsx`](../../src/app/about-us/page.tsx)).
   - Default export renders `<WarrantyPageTemplate {...loadWarrantyPage()} />`.

### 6. Theme (if needed)

Add or extend CSS under `src/ui/CSS/site/` and import from globals (target: `src/ui/CSS/globals.css`; pre-migration: `src/theme/site/` and [`src/app/globals.css`](../../src/app/globals.css)).

### 7. Verify

```bash
pnpm run check
```

Manually open the new URL in `pnpm dev`.

Update [DESIGN-SYSTEM.md](../../DESIGN-SYSTEM.md) / [TREE.md](../../TREE.md) when the page is part of the public route list.

## Done when

- The route appears in `project.config.json` and loads without parser errors.
- `pnpm run check` passes.
- Navigation and `site-meta` titles match the new page if it is public.
- Copy lives in `content/`, not in components.

## Reference implementation

**About us:** `loadAboutUsPage` + `AboutUsPageTemplate` + `AboutUsPageViewModel` + `src/app/about-us/page.tsx` + hero and body JSON under `content/about-us/` (pre-migration loader paths under `src/site/marketing/`).
