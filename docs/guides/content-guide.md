---
kind: standard
id: content-guide
title: "Content editing guide"
status: active
created: 2026-11-07
updated: 2026-12-15
owner: human
applies_to: ["content/**"]
related:
  - ../runbooks/projects-gallery-media.md
  - images-and-media.md
  - seo-and-analytics.md
---

## Content editing guide

For **editors and copywriters**: change site text here, not in `.tsx` files or
TypeScript under `src/logic/`.

All files in [`content/`](../../content/) are **JSON** with Bulgarian
user-facing strings, numbers, and paths (for example image URLs). The Logic
layer (`src/logic/**`) reads them at build/request time, checks required fields,
and passes clean props to the UI. See
[ARCHITECTURE.md](../../ARCHITECTURE.md) for how Logic is
organized.

Layout: **nine folders** (`site/` + eight main routes) per
[ARCHITECTURE.md](../../ARCHITECTURE.md) (Data conventions).

## Rules

1. **Edit JSON only** for wording, links, and media paths.
2. **Keep the JSON shape** — missing keys or empty required strings cause
   loaders to throw when the site builds or loads.
3. After substantive edits, run from the repo root:
   - Spot-check in `pnpm dev` (loaders throw on bad JSON).
   - Before merge, developers run `pnpm run check:push` (see
     [contributing.md](../standards/contributing.md)).
4. **Phone and email on `/contacts`** come from environment variables
   ([setup.md](../runbooks/setup.md)), not from JSON. Labels for those fields
   are in `content/contacts/contacts.json`.
5. **The Hook submit copy:** `form.submitUnavailableBg` in
   `content/contacts/contacts.json` is shown after valid client-side submit
   until delivery is wired (step 3). Public phone and email still come from env
   ([setup.md](../runbooks/setup.md)).

Developer rules for `content/`: `.claude/rules/content.md`.

## Site-wide (every page)

| File                                                         | What you control                                                                                                                  |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| [`site/site-meta.json`](../../content/site/site-meta.json)   | Site name, default SEO description, browser title pattern, brand lines in header/footer, short title per page (for the tab title) |
| [`site/chrome-ui.json`](../../content/site/chrome-ui.json)   | Skip link, navigation aria labels, mobile menu labels, theme menu (light/dark) copy                                               |
| [`site/navigation.json`](../../content/site/navigation.json) | Main menu links and header CTA (label + URL)                                                                                      |
| [`site/footer.json`](../../content/site/footer.json)         | Footer blurb and company name (copyright line)                                                                                    |
| [`site/not-found.json`](../../content/site/not-found.json)   | Title, message, and home link for the HTTP 404 page                                                                               |

SEO / tab titles: [seo-and-analytics.md](seo-and-analytics.md).

## Page heroes (inner routes)

[`site/page-hero.json`](../../content/site/page-hero.json) holds one block per
route key: `eyebrow`, `title`, `lead`. Used on `/services`, `/projects`,
`/price-list`, `/about-us`, `/privacy-policy`, `/contacts`. The home page hero
is **not** here — it lives in `home/home-hero.json`. Calculator hero copy lives
in `calculator/calculator-page.json`, not here.

## Home page (`/`)

| File                                                             | What you control                                                                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`home/home-hero.json`](../../content/home/home-hero.json)       | Three blocks: `hero`, `process`, and `finalCta` (text + button labels/URLs + photo paths) |
| [`home/trust-points.json`](../../content/home/trust-points.json) | Short trust bullets                                                                       |
| [`services/services.json`](../../content/services/services.json) | Service cards (also powers `/services`)                                                   |
| [`projects/projects.json`](../../content/projects/projects.json) | Project teaser cards on home (not the immersive `/projects` gallery)                      |
| [`home/testimonials.json`](../../content/home/testimonials.json) | Quotes on home                                                                            |

## Other routes (summary)

| Route             | Main content files                                                                                                                                                                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/services`       | `site/page-hero.json` → `services`, plus `services/services.json` for cards. Detail pages `/services/<slug>` use `services/<slug>.json` (`bathroom`, `interior`, `exterior`, `stairs`) — edit copy only; do not rename slugs without a developer. The calculator button label is in `services/service-actions.json`. |
| `/projects`       | `site/page-hero.json` → `projects`: **`emptyMessage` only** (no `PageHero`); gallery via `projects/manifest.json` + `public/media/projects/<slug>/*.avif` — see [projects-gallery-media.md](../runbooks/projects-gallery-media.md); home teasers via `projects/projects.json`                                        |
| `/price-list`     | `site/page-hero.json`, `price-list/pricing-page.json`, `site/list-of-prices.json` (tariff rows), `site/pricing-display-labels.json` (unit/price wording)                                                                                                                                                             |
| `/calculator`     | `calculator/calculator-page.json` (page + channel copy / hero), branch flows `bathroom.json`, `interior.json`, `exterior.json`, `staircase.json`, hand-off `inquiry-calculator-append.json`; shared tariff from `site/list-of-prices.json`                                                                           |
| `/about-us`       | `site/page-hero.json`, `about-us/about-us.json` (sections with titles and paragraphs)                                                                                                                                                                                                                                |
| `/privacy-policy` | `site/page-hero.json`, `privacy-policy/privacy-policy.json` — edit the `paragraphs` array                                                                                                                                                                                                                            |
| `/contacts`       | `site/page-hero.json`, `contacts/contacts.json` (labels, service categories, form copy including not-configured message)                                                                                                                                                                                             |

## Price list specifics

- **`site/list-of-prices.json`** — catalog codes, Bulgarian titles, section ids,
  amounts. Do not duplicate this file elsewhere.
- **`site/pricing-display-labels.json`** — how prices read on screen (“from”,
  “per m²”, gift labor, etc.).
- **`price-list/pricing-page.json`** — extra copy on the price-list page
  (silicone note, table column headers, hero lead pattern).

## Images in JSON

Prefer paths like `"/media/photo-name.avif"` for **new** product photos. Files
must exist under [`public/media/`](../../public/media/). Paths and folders must
be **kebab-case** (see [images-and-media.md](images-and-media.md) — agents
rename non-kebab media before use and notify the owner after). Legacy `.jpg`
paths may still appear until replaced — do not add new non-AVIF product photos.

## What editors should not change

- Files under `src/`, `scripts/`, or config — request a developer.
- [`project.config.json`](../../project.config.json) — route and tooling map;
  updated when routes are added
  ([runbooks/add-page-slug.md](../runbooks/add-page-slug.md)).
- [`content/cross-page-whitelist.yaml`](../../content/cross-page-whitelist.yaml)
  — developer-owned list of which page loaders may read another route’s JSON.
