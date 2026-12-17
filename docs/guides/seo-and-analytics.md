---
kind: standard
id: seo-and-analytics
title: "SEO and analytics"
status: active
created: 2026-11-07
updated: 2026-12-17
owner: human
related:
  - ../../content/site/site-meta.json
  - ../../src/app/layout.tsx
---

## SEO and analytics

What the codebase implements today versus what still waits for full search and
sharing visibility. Rules: `docs/pages/seo/rules.md`.

Editors changing titles and descriptions: start in `content/site/site-meta.json`.

## Implemented

### Default metadata (all pages)

[`src/app/layout.tsx`](../../src/app/layout.tsx) exports `metadata` from
Logic-loaded site meta:

- **`title`:** default `siteName`; template `%s · {siteName}` (separator from
  JSON).
- **`description`:** site-wide default from
  [`content/site/site-meta.json`](../../content/site/site-meta.json) →
  `description`.
- **`lang`:** `bg` on `<html>`.

Edit the default description and site name in **`content/site/site-meta.json`**,
not in the layout file.

### Bulgarian URLs

Public paths are Bulgarian and live in one table,
[`src/contracts/site/siteRoutes.ts`](../../src/contracts/site/siteRoutes.ts)
(`C15-1`, `C15-2`). Use its helpers (`servicePath`, `calculatorPath`, ...) and
never write a path by hand. An old English path or an internal id used as a URL
segment is a 404.

### Per-route metadata

Each `page.tsx` exports `generateMetadata` and calls a builder from
[`src/logic/site/buildRouteMetadata.ts`](../../src/logic/site/buildRouteMetadata.ts):

- `buildRouteMetadata` for a plain route;
- `buildServiceDetailMetadata` for a service detail page;
- `buildCalculatorMetadata` for calculator pages (`noindex, follow`).

Each sets title, description, canonical, Open Graph and Twitter fields (`C15-3`,
`C15-4`). The copy lives in
[`content/site/site-meta.json`](../../content/site/site-meta.json), never in
code. The site URL comes from the same file (`C15-9`).

### Sitemap and robots

`sitemap.xml` and `robots.txt` are route handlers
([`src/app/sitemap.xml/route.ts`](../../src/app/sitemap.xml/route.ts),
[`src/app/robots.txt/route.ts`](../../src/app/robots.txt/route.ts)), not
`sitemap.ts` / `robots.ts`. Reason: the depcruise rule `app-no-logic` forbids
`src/app` from importing Logic, and the metadata-file convention would need it.
The handlers are thin; the bodies come from
[`src/logic/site/buildCrawlerFiles.ts`](../../src/logic/site/buildCrawlerFiles.ts)
(`listSitemapUrls`, `buildSitemapXml`, `buildRobotsTxt`).

### llms.txt

[`public/llms.txt`](../../public/llms.txt) is a static file listing the Bulgarian
paths (`C15-8`). A test guards it against drift from `siteRoutes.ts`.

### LocalBusiness JSON-LD

Data: [`content/site/local-business.json`](../../content/site/local-business.json).
Builder: `buildLocalBusinessJsonLd`. The `JsonLdScript` atom renders it inside
the Home and Contacts templates (`C15-7`). The phone comes only from
`NEXT_PUBLIC_CONTACT_PHONE`. No street address, rating or review markup.

### Add a new route

1. Add the path to `siteRoutes.ts`.
2. Add a key and a description to `content/site/site-meta.json`.
3. Call a builder in the page's `generateMetadata`.
4. Add the path to the sitemap list (`listSitemapUrls`) and to `public/llms.txt`.

Analytics: no analytics script (cookie-less analytics, not planned yet).

## Still waiting

- Google Search Console and Bing Webmaster Tools (need the live domain).
- Google Business Profile: name, address and service area are the owner's to fix.
- Real reviews (no review markup until they exist).
- The decking route.
- Gallery photos with Bulgarian slugs.
- Open: exact business name and service radius.

## Editor checklist (SEO copy)

1. Keep `content/site/site-meta.json` → `description` accurate and unique enough
   for the home snippet.
2. Fill the title and description of every public route in `site-meta.json`.
3. Use meaningful H1 text via `content/site/page-hero.json` /
   `content/home/home-hero.json` (rendered in organisms, not hardcoded in TS).
4. Plan a default OG image under `public/media/` (not added yet).

## Domain and Search Console

The production **domain** (**D2**) is `protiles.bg`, not yet connected (see
`PLAN.md`). Google Search
Console and host-level HTTPS redirects are **out of scope** until domain and
deployment are documented in [deploy.md](../runbooks/deploy.md).
