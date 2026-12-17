---
kind: standard
id: seo-rules
title: "SEO basics rules"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

# SEO basics: rules

Design: `docs/superpowers/specs/2026-12-17-seo-basics-design.md`.

- `C15-1` Public paths are the Bulgarian table in `src/contracts/site/siteRoutes.ts`; no old English path answers 200.
- `C15-2` URL segments map to internal ids through one registry; an unknown segment or an internal id used as a segment is a 404.
- `C15-3` Every route has a title, a description and a canonical URL from site meta.
- `C15-4` Every route has Open Graph and Twitter fields.
- `C15-5` The sitemap (route handler `sitemap.xml/route.ts`) lists the published routes only.
- `C15-6` `robots.txt` (route handler `robots.txt/route.ts`) allows all and names the sitemap; calculator pages are `noindex, follow`.
- `C15-7` LocalBusiness JSON-LD on Home and Contacts has no street address, rating or review.
- `C15-8` `/llms.txt` lists the Bulgarian paths.
- `C15-9` The site URL comes from content, not from code.
