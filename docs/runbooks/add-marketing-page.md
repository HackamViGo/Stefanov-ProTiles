---
kind: runbook
id: add-marketing-page
title: "Add a new marketing page"
status: draft
created: 2026-11-07
updated: 2026-11-07
owner: human
related:
  - ../templates/runbook.md
  - ../standards/contributing.md
  - ../../ARCHITECTURE.md
---

# Add a new marketing page

One new public App Router page that follows the Data → Logic → Template → Page pattern.

## When

You need a new URL in the marketing site (not an API route or a dev-only preview).

## Prerequisites

- Route path chosen (kebab-case folder under `src/app/`, e.g. `/warranty` → `src/app/warranty/page.tsx`).
- Copy available or stubbed in JSON.
- You know whether the page uses **`PageHero`** (typical) or a custom layout (e.g. home uses `Hero` only on `/`).

## Steps

### 1. Register the route

In [`project.config.json`](../../project.config.json):

- Add `ui.routes["/<path>"]` → `src/app/<path>/page.tsx`.
- Add any new content paths under `data` if this page has dedicated JSON files.

### 2. Data (`content/`)

At minimum for a standard inner page:

1. Add hero copy under [`content/page-hero.json`](../../content/page-hero.json) (new key matching the route slug, e.g. `"warranty"`).
2. Add a **`documentTitles`** entry in [`content/site-meta.json`](../../content/site-meta.json) (Bulgarian tab title).
3. If the page should appear in the header, add a link in [`content/navigation.json`](../../content/navigation.json).
4. Add route-specific JSON (e.g. `content/warranty.json`) if the body is more than a hero — follow shapes used on similar routes (`about-us/about-us.json`, `privacy-policy.json`).

Run `pnpm audit:localize -- --scope=<slug>` after JSON edits when possible.

### 3. Contracts (`src/contracts/`)

- Extend **`SiteDocumentTitleKey`** in [`src/contracts/siteMeta.ts`](../../src/contracts/siteMeta.ts) with the new slug.
- Add or extend a page view-model type (see [`marketingPages.ts`](../../src/contracts/marketingPages.ts) or a dedicated contract file).
- Keep contracts free of React and `src/site/` imports (enforced by ESLint).

### 4. Logic (`src/site/`)

1. Add a parser if you introduced new JSON (`parseWarrantyData.ts` or similar).
2. Add **`loadWarrantyPage()`** (name pattern: `load<Route>Page`) that:
   - Calls `readContentJson` only inside `src/site/**`.
   - Validates with parsers.
   - Returns the contract view model.
3. Register the document title key in [`parseSiteMeta.ts`](../../src/site/chrome/parseSiteMeta.ts) `DOCUMENT_TITLE_KEYS` and in `site-meta.json`.

Wire the loader in [`scripts/content-audit/smokeSiteLoaders.ts`](../../scripts/content-audit/smokeSiteLoaders.ts) and extend [`routeScope.ts`](../../scripts/content-audit/routeScope.ts) if you use scoped localize audits.

### 5. UI

1. **Organisms** under `src/components/organisms/<domain>/` for page sections (if needed).
2. **`WarrantyPageTemplate`** under `src/components/templates/` — arranges organisms; no `load*` calls; no Bulgarian literals.
3. **`src/app/warranty/page.tsx`** — target ≤ ~60 lines:
   - `generateMetadata()` → `loadDocumentTitle("<slug>")` (see [`about-us/page.tsx`](../../src/app/about-us/page.tsx)).
   - Default export renders `<WarrantyPageTemplate {...loadWarrantyPage()} />`.

### 6. Theme (if needed)

Add or extend CSS under `src/theme/site/` and import from [`src/app/globals.css`](../../src/app/globals.css) if new layout or components need styles.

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

**About us:** `loadAboutUsPage` + `AboutUsPageTemplate` + `AboutUsPageViewModel` + `src/app/about-us/page.tsx` + `page-hero.json` / `about-us/about-us.json`.
