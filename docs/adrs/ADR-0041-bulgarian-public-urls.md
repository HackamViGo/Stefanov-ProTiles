---
kind: decision
id: ADR-0041
title: "Bulgarian public URLs, English internal ids"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Bulgarian public URLs, English internal ids

The owner decided on 2026-12-17 that every public URL is a Latin-script
Bulgarian word (`/uslugi`, `/proekti`, `/kontakti`), because a Bulgarian
visitor and a Bulgarian search query match it better than `/services`.

- Table of paths and the segment-to-id maps: `src/contracts/site/siteRoutes.ts`.
- Internal ids stay English: service slugs, calculator category ids,
  `content/<id>/`, `docs/pages/<id>/`, the glossary and `<slug>` in prose.
- No redirects from the old English paths: nothing was public yet. The only
  redirects are `/home` to `/` and the `?category=` ones.
- The owner asked to fix the one stale path in `.claude/rules/content.md`
  (`/projects` became `/proekti`); that gate file changes with this ADR.

## Why

- URL words are a ranking and trust signal for a local Bulgarian business.
- Renaming before launch costs one change; after launch it costs redirects and
  lost links.

## Consequences

- A new route is added to `siteRoutes.ts` first, then to `site-meta.json` and
  the sitemap list (`docs/guides/seo-and-analytics.md`).
- Sitemap and robots are route handlers, because `app-no-logic` lets only
  page, layout and route files call logic.
