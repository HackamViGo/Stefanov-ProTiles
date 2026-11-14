---
kind: standard
id: content-guide
title: "Content editing guide"
status: draft
created: 2026-11-07
updated: 2026-11-12
owner: human
applies_to: ["content/**"]
related:
  - ../decisions/ADR-0002-content-layer-folder-layout.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../plan/archive/content-folder-layout-refactor.md
  - ../runbooks/projects-gallery-media.md
  - ../plan/projects-three-layer-gallery.md
  - images-and-media.md
---

## Content editing guide

For **editors and copywriters**: change site text here, not in `.tsx` files or TypeScript under `src/logic/`.

All files in [`content/`](../content/) are **JSON** with Bulgarian user-facing strings, numbers, and paths (for example image URLs). The Logic layer (`src/logic/**`) reads them at build/request time, checks required fields, and passes clean props to the UI. See [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md) for how Logic is organized.

Layout: **nine folders** (`site/` + eight main routes) per [ADR-0002](../decisions/ADR-0002-content-layer-folder-layout.md). A page loader must not read another route’s JSON unless the path is listed in [`content/cross-page-whitelist.yaml`](../../content/cross-page-whitelist.yaml) with a short `reason`.

## Rules

1. **Edit JSON only** for wording, links, and media paths.
2. **Keep the JSON shape** — missing keys or empty required strings cause loaders to throw when the site builds or loads.
3. After substantive edits, run from the repo root:
   - `pnpm audit:localize` (optionally `pnpm audit:localize -- --scope=<route>`)
   - `pnpm run check` (or at least `pnpm dev` and click through the page you changed)
4. **Phone and email on `/contacts`** come from environment variables ([setup.md](../runbooks/setup.md)), not from JSON. Labels for those fields are in `content/contacts/contacts.json`.

Technical registry for developers: [content/README.md](../content/README.md).

## Site-wide (every page)

| File                                                         | What you control                                                                                                                  |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| [`site/site-meta.json`](../../content/site/site-meta.json)   | Site name, default SEO description, browser title pattern, brand lines in header/footer, short title per page (for the tab title) |
| [`site/chrome-ui.json`](../../content/site/chrome-ui.json)   | Skip link, navigation aria labels, mobile menu labels, theme menu (light/dark) copy                                               |
| [`site/navigation.json`](../../content/site/navigation.json) | Main menu links and header CTA (label + URL)                                                                                      |
| [`site/footer.json`](../../content/site/footer.json)         | Footer blurb and company name (copyright line)                                                                                    |

## Page heroes (inner routes)

[`site/page-hero.json`](../../content/site/page-hero.json) holds one block per route key: `eyebrow`, `title`, `lead`. Used on `/services`, `/projects`, `/price-list`, `/about-us`, `/privacy-policy`, `/contacts`. The home page hero is **not** here — it lives in `home/home-hero.json`.

## Home page (`/`)

| File                                                             | What you control                                                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`home/home-hero.json`](../../content/home/home-hero.json)       | Large hero, process section, gallery intro, bottom CTA strip (text + button labels/URLs + photo paths) |
| [`home/trust-points.json`](../../content/home/trust-points.json) | Short trust bullets                                                                                    |
| [`services/services.json`](../../content/services/services.json) | Service cards (also powers `/services`)                                                                |
| [`projects/projects.json`](../../content/projects/projects.json) | Project gallery on home (not the empty `/projects` page body)                                          |
| [`home/testimonials.json`](../../content/home/testimonials.json) | Quotes on home                                                                                         |

## Other routes (summary)

| Route             | Main content files                                                                                                                                                                                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/services`       | `site/page-hero.json` → `services`, plus `services/services.json`                                                                                                                                                                                                             |
| `/projects`       | `site/page-hero.json` → `projects`: **`emptyMessage` only** (no `PageHero`); gallery via `projects/manifest.json` + `public/media/projects/<slug>/*.avif` — see [projects-gallery-media.md](../runbooks/projects-gallery-media.md); home teasers via `projects/projects.json` |
| `/price-list`     | `site/page-hero.json`, `price-list/pricing-page.json`, `site/list-of-prices.json` (tariff rows), `site/pricing-display-labels.json` (unit/price wording)                                                                                                                      |
| `/about-us`       | `site/page-hero.json`, `about-us/about-us.json` (sections with titles and paragraphs)                                                                                                                                                                                         |
| `/privacy-policy` | `site/page-hero.json`, `privacy-policy/privacy-policy.json` (body paragraphs)                                                                                                                                                                                                 |
| `/contacts`       | `site/page-hero.json`, `contacts/contacts.json` (labels, service categories, form copy)                                                                                                                                                                                       |

## Price list specifics

- **`site/list-of-prices.json`** — catalog codes, Bulgarian titles, section ids, amounts. Do not duplicate this file elsewhere.
- **`site/pricing-display-labels.json`** — how prices read on screen (“from”, “per m²”, gift labor, etc.).
- **`price-list/pricing-page.json`** — extra copy on the price-list page (silicone note, table column headers, hero lead pattern).

## Images in JSON

Use paths like `"/media/photo-name.jpg"`. Files must exist under [`public/media/`](../../public/media/). See [images-and-media.md](images-and-media.md).

## What editors should not change

- Files under `src/`, `scripts/`, or config — request a developer.
- [`project.config.json`](../project.config.json) — route and tooling map; updated when routes are added ([runbooks/add-marketing-page.md](../runbooks/add-marketing-page.md)).
