# Content (DATA layer)

<!-- brief -->

- **Purpose:** DATA layer. JSON only (copy, numbers, URLs, media paths); no
  logic.
- **Key files:** nine folders (`site/` plus eight routes), registry in
  `project.config.json` → `data`, cross-page reads whitelisted in
  `cross-page-whitelist.yaml`.
- **Trap:** change wording here, never in `.tsx` or `src/logic` string literals;
  no loose `*.json` at the `content/` root.
- **Trap:** parsers throw on missing or empty required fields; match existing
  key shapes when adding fields.
- **Tests:** spot-check loaders in `pnpm dev`; before merge run `pnpm run check:push`.

<!-- /brief -->

**Editors (non-developers):** start with
[docs/guides/content-guide.md](../docs/guides/content-guide.md).

All user-facing copy for the site lives here: Bulgarian text, numbers, URLs, and
media paths. **No logic** — only JSON. Logic in `src/logic/**` reads these files
via `readContentJson`, validates them in parsers, and passes view models to
templates.

**Layout:** Nine folders — `site/` plus eight routes (`home/`,
`services/`, `projects/`, `price-list/`, `about-us/`, `privacy-policy/`,
`contacts/`, `calculator/`). No loose `*.json` at this directory root.
Cross-page reads are listed in
[`cross-page-whitelist.yaml`](./cross-page-whitelist.yaml).

## Rules for editors and agents

- Change wording here, not in `.tsx` or `src/logic/**` string literals.
- After editing, run `pnpm dev` to exercise loaders, then `pnpm run check:push`
  before merge.
- Parsers throw on missing or empty required fields; match existing key shapes
  when adding fields.
- **Voice (owner rule, every page):** casual but professional; it closes the
  distance without being chummy. Never cold, stiff or brochure-like, never
  over-friendly. One voice across all copy, held as strictly as the capital
  "Вие / Вашият". This rule wins over a single wording the owner picks: when
  his wording breaks it, say so and offer a fix.
- **Formal „Вие“ everywhere, buttons included (owner rule, 2026-12-11):**
  „Вижте“, „Изчислете“, „Заявете“, „Свържете се“; never the informal „Виж“,
  „Изчисли“, „Заяви“. Pronouns „Вие / Вашият“ start with a capital.
- **Show, do not boast (owner rule, 2026-12-11):** never say we are the best
  or stress a strength in every sentence (Germany, quality, precision). Name
  a fact once, in passing; the context proves it. Do not repeat the same
  word or number (like "4" services) across neighbouring texts.

**Registry:** `project.config.json` → `data` lists the same paths for tooling.

---

## `site/` (every page)

| File                          | Purpose                                                                                                      | Loaded by                                                                | Surfaces on                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `site-meta.json`              | Site name, default SEO description, document title separator, brand lockup lines, per-route `<title>` labels | `loadSiteMeta()` → `parseSiteMeta.ts`; brand also via `loadSiteChrome()` | `src/app/layout.tsx` metadata; `BrandLockup` in header/footer |
| `chrome-ui.json`              | Skip link, nav `aria-label`s, mobile menu open/close labels, theme menu copy                                 | `loadSiteChrome()` → `parseChromeUi.ts`                                  | `SiteHeader`, `SiteFooter`, `ThemeMenu`, `SkipLink`           |
| `navigation.json`             | Primary nav links + header CTA label/href                                                                    | `loadSiteChrome()` → `parseNavigationData()`                             | Header and footer link lists                                  |
| `footer.json`                 | Footer blurb + company name (for copyright year formatting)                                                  | `loadSiteChrome()` → `parseFooterData()`                                 | `SiteFooter`                                                  |
| `page-hero.json`              | Page hero blocks keyed by route id; `projects` also has `emptyMessage`                                       | `parsePagesData.ts` from multiple loaders                                | Inner marketing routes (not home hero)                        |
| `list-of-prices.json`         | Tariff catalog                                                                                               | `loadPricingCatalog()`                                                   | `/price-list`, calculator                                     |
| `pricing-display-labels.json` | Catalog format labels                                                                                        | `loadPricingDisplayLabels()`                                             | Price list + calculator                                       |
| `not-found.json`              | Title, message, and home link for HTTP 404                                                                   | `loadNotFoundPage()` → `parseNotFoundPage.ts`                            | `src/app/not-found.tsx`                                       |

---

## `home/` (`/`)

| File                | Purpose                                                          | Loaded by                                    | Surfaces on        |
| ------------------- | ---------------------------------------------------------------- | -------------------------------------------- | ------------------ |
| `home-hero.json`    | Hero, process section (step label, icons), final CTA             | `loadHomePage()` → `parseHomeData()`         | `HomePageTemplate` |
| `trust-points.json` | Trust strip items, two `lines` each                              | `loadHomePage()` → `parseTrustData()`        | `TrustStrip`       |
| `testimonials.json` | Reviews; `"sample": true` ones never reach production (ADR-0034) | `loadHomePage()` → `parseTestimonialsData()` | `ReviewStack`      |

Home also reads **`services/services.json`** and **`projects/projects.json`**
(whitelisted cross-page).

---

## `services/` (`/services`)

| File            | Purpose       | Loaded by                                        |
| --------------- | ------------- | ------------------------------------------------ |
| `services.json` | Service cards | `loadServicesPage()`; home grid via whitelist    |
| `<slug>.json`   | Detail body   | `loadServiceDetailPage()` for `/services/<slug>` |

Uses `site/page-hero.json` → `services` hero. Detail slugs: `bathroom`,
`interior`, `exterior`, `stairs`.

---

## `projects/` (`/projects`)

| File                   | Purpose                                                      | Loaded by                      |
| ---------------------- | ------------------------------------------------------------ | ------------------------------ |
| `manifest.json`        | Gallery registry (slugs, titles, overlay chrome, cover alts) | `loadProjectsPage()`           |
| `manifest.schema.yaml` | Machine-readable manifest shape                              | (documentation)                |
| `projects.json`        | Home cover slides and their arrow labels                     | `loadHomePage()` via whitelist |

See [content/projects/README.md](projects/README.md) and
[projects-gallery-media.md](../docs/runbooks/projects-gallery-media.md). Raster
frames: `public/media/projects/<slug>/*.avif`. Uses `site/page-hero.json` →
`projects` `emptyMessage` only.

---

## `price-list/` (`/price-list`)

| File                | Purpose                          | Loaded by             |
| ------------------- | -------------------------------- | --------------------- |
| `pricing-page.json` | Section titles and table headers | `loadPriceListPage()` |

Catalog via `site/list-of-prices.json`; units and badges via
`site/pricing-display-labels.json`.

---

## `about-us/`, `privacy-policy/`, `contacts/`

| Folder            | File                  | Loader                    |
| ----------------- | --------------------- | ------------------------- |
| `about-us/`       | `about-us.json`       | `loadAboutPage()`         |
| `privacy-policy/` | `privacy-policy.json` | `loadPrivacyPolicyPage()` |
| `contacts/`       | `contacts.json`       | `loadContactsPage()`      |

Each uses the matching key in `site/page-hero.json`.

---

## `calculator/` (`/calculator`)

| File                             | Purpose                 |
| -------------------------------- | ----------------------- |
| `calculator-page.json`           | Page + channel copy     |
| `inquiry-calculator-append.json` | The Hook hand-off       |
| `bathroom.json`, …               | Branch flow definitions |

---

## Quick map: loader → files

| Loader (`src/logic/...`)   | Content files                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `loadSiteMeta`             | `site/site-meta.json`                                                                    |
| `loadSiteChrome`           | `site/navigation.json`, `site/footer.json`, `site/chrome-ui.json`, `site/site-meta.json` |
| `loadHomePage`             | `home/*`, `services/services.json`, `projects/projects.json` (whitelist)                 |
| `loadServicesPage`         | `site/page-hero.json`, `services/services.json`                                          |
| `loadProjectsPage`         | `site/page-hero.json`                                                                    |
| `loadPriceListPage`        | `site/page-hero.json`, `price-list/pricing-page.json`, catalog/labels in `site/`         |
| `loadPricingCatalog`       | `site/list-of-prices.json`                                                               |
| `loadPricingDisplayLabels` | `site/pricing-display-labels.json`                                                       |
| `loadAboutPage`            | `site/page-hero.json`, `about-us/about-us.json`                                          |
| `loadPrivacyPolicyPage`    | `site/page-hero.json`, `privacy-policy/privacy-policy.json`                              |
| `loadContactsPage`         | `site/page-hero.json`, `contacts/contacts.json`                                          |
| `loadCalculatorPage`       | `calculator/calculator-page.json`, `calculator/{branch}.json`, `site/` catalog           |

Loader errors surface when you run `pnpm dev` or `pnpm run build`.
