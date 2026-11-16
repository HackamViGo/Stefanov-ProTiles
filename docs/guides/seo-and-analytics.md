---
kind: standard
id: seo-and-analytics
title: "SEO and analytics"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
related:
  - ../../content/site/site-meta.json
  - ../../src/app/layout.tsx
  - ../plan/product-backlog.md
  - content-guide.md
---

## SEO and analytics

What the codebase implements today versus what is still missing for full search
and sharing visibility.

Editors changing tab titles and the default description: start in
[content-guide.md](content-guide.md) (`site/site-meta.json`).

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

### Per-route document titles

Each marketing `page.tsx` typically defines:

```ts
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("<route-key>") };
}
```

Tab titles come from `content/site/site-meta.json` → `documentTitles` (Bulgarian
labels). Keys must match
[`SiteDocumentTitleKey`](../../src/contracts/site/siteMeta.ts).

## Not implemented in this repository

| Feature                            | Status                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **`sitemap.xml`**                  | No `src/app/sitemap.ts` or static sitemap file                                                              |
| **`robots.txt`**                   | No `src/app/robots.ts` or `public/robots.txt`                                                               |
| **Open Graph / Twitter cards**     | No `openGraph` or `twitter` fields in layout or page metadata                                               |
| **JSON-LD / LocalBusiness schema** | Not present                                                                                                 |
| **Analytics**                      | No analytics script; [product-backlog.md](../plan/product-backlog.md) — item **C7** (cookie-less analytics) |

Add these when you target Google indexing and social previews. After
implementation, extend this doc with the chosen URLs and env vars.

## Editor checklist (SEO copy)

1. Keep `content/site/site-meta.json` → `description` accurate and unique enough
   for the home snippet.
2. Fill every `documentTitles` key for public routes.
3. Use meaningful H1 text via `content/site/page-hero.json` /
   `content/home/home-hero.json` (rendered in organisms, not hardcoded in TS).
4. When OG is added, plan a default OG image under `public/media/`.

## Domain and Search Console

Production **domain** (**D2** in
[product-backlog.md](../plan/product-backlog.md)) is still open. Google Search
Console and host-level HTTPS redirects are **out of scope** until domain and
deployment are documented in [deployment.md](../runbooks/deployment.md).
