# Content (DATA layer)

All user-facing copy for the site lives here: Bulgarian text, numbers, URLs, and media paths. **No logic** — only JSON. Logic in `src/site/**` reads these files via `readContentJson`, validates them in parsers, and passes view models to templates.

**Rules for editors and agents**

- Change wording here, not in `.tsx` or `src/site/**` string literals.
- After editing, run `pnpm audit:localize` (optionally `--scope=<route>`) and `pnpm run check`.
- Parsers throw on missing or empty required fields; match existing key shapes when adding fields.

**Registry:** `project.config.json` → `contentPaths` lists the same paths for tooling.

---

## Shell (every page)

| File              | Purpose                                                                                                      | Loaded by                                                                | Surfaces on                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `site-meta.json`  | Site name, default SEO description, document title separator, brand lockup lines, per-route `<title>` labels | `loadSiteMeta()` → `parseSiteMeta.ts`; brand also via `loadSiteChrome()` | `src/app/layout.tsx` metadata; `BrandLockup` in header/footer |
| `chrome-ui.json`  | Skip link, nav `aria-label`s, mobile menu open/close labels, theme menu copy                                 | `loadSiteChrome()` → `parseChromeUi.ts`                                  | `SiteHeader`, `SiteFooter`, `ThemeMenu`, `SkipLink`           |
| `navigation.json` | Primary nav links + header CTA label/href                                                                    | `loadSiteChrome()` → `parseNavigationData()`                             | Header and footer link lists                                  |
| `footer.json`     | Footer blurb + company name (for copyright year formatting)                                                  | `loadSiteChrome()` → `parseFooterData()`                                 | `SiteFooter`                                                  |

---

## Shared across routes

| File             | Purpose                                                                                             | Loaded by                                 | Surfaces on                                                                                                            |
| ---------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `page-hero.json` | Page hero blocks (`eyebrow`, `title`, `lead`) keyed by route id; `projects` also has `emptyMessage` | `parsePagesData.ts` from multiple loaders | `/services`, `/projects`, `/about-us`, `/privacy-policy`, `/price-list`, `/contacts` heroes (and projects empty state) |

---

## `/` Home

| File                | Purpose                                                                | Loaded by                                                       | Surfaces on                                                 |
| ------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- |
| `home-hero.json`    | Hero, process section, gallery intro, CTA strip                        | `loadHomePage()` → `parseHomeData()`                            | `HomePageTemplate` (Hero, Process, gallery heading, etc.)   |
| `trust-points.json` | Trust strip items                                                      | `loadHomePage()` → `parseTrustData()`                           | `TrustStrip`                                                |
| `services.json`     | Service cards for home grid (`items[]` with href, title, text, photos) | `loadHomePage()` + `loadServicesPage()` → `parseServicesData()` | Home `ServicesGrid`; full `/services` catalog               |
| `projects.json`     | Project gallery cards for home (`items[]`, section labels)             | `loadHomePage()` → `parseProjectsData()`                        | Home `ProjectGallery` (not the `/projects` empty page body) |
| `testimonials.json` | Testimonial quotes                                                     | `loadHomePage()` → `parseTestimonialsData()`                    | `Testimonials`                                              |

---

## `/services`

Uses `page-hero.json` → `services` hero plus **`services.json`** (same file as home grid).

---

## `/projects`

Uses `page-hero.json` → `projects` hero + **`emptyMessage`** only. Gallery cards on home come from **`projects.json`**, not this hero file.

---

## `/price-list`

| File                          | Purpose                                                                                       | Loaded by                    | Surfaces on                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------- |
| `page-hero.json`              | `price-list` hero                                                                             | `loadPriceListPage()`        | `PageHero`                                                           |
| `pricing-page.json`           | Hero lead tariff placeholder pattern, silicone note, table headers, calculator CTA block      | `loadPriceListPage()`        | Price list template sections                                         |
| `list-of-prices.json`         | Tariff metadata + priced line items (`code`, `titleBg`, `section`, amounts, visibility)       | `loadPricingCatalog()`       | `/price-list` tables; `/calculator` estimate engine (shared catalog) |
| `pricing-display-labels.json` | Formatting labels for units, “from”, quotation rows, estimate table headers, gift labor, etc. | `loadPricingDisplayLabels()` | Catalog formatters; bathroom estimate display                        |

---

## `/calculator`

| File                       | Purpose                                                                                             | Loaded by                                                                                                    | Surfaces on                              |
| -------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `calculator-page.json`     | Page hero + category picker (`categories[]`, `comingSoonBg`)                                        | `loadCalculatorPage()`                                                                                       | `CalculatorPageTemplate` / category grid |
| `calculator/bathroom.json` | Bathroom flow copy: steps, choices, nav, summary labels, estimate disclaimer / demolition-skip line | `loadCalculatorPage()` → `parseBathroomFlow()`; estimate copy flows to `calculateBathroomEstimate` via hooks | Bathroom wizard UI + summary table       |

Also uses **`list-of-prices.json`** (catalog snapshot on the page VM).

`project.config.json` references future `calculator/interior.json`, `exterior.json`, `staircase.json`; only **`bathroom.json`** exists today. Other categories are disabled in `calculator-page.json`.

---

## `/about-us`

| File             | Purpose                                                          | Loaded by                              | Surfaces on    |
| ---------------- | ---------------------------------------------------------------- | -------------------------------------- | -------------- |
| `page-hero.json` | `about-us` hero                                                  | `loadAboutPage()`                      | `PageHero`     |
| `about.json`     | Article sections (`sections[]` with `id`, `title`, `paragraphs`) | `loadAboutPage()` → `parseAboutData()` | `ProseSection` |

---

## `/privacy-policy`

| File                  | Purpose                | Loaded by                                              | Surfaces on    |
| --------------------- | ---------------------- | ------------------------------------------------------ | -------------- |
| `page-hero.json`      | `privacy-policy` hero  | `loadPrivacyPolicyPage()`                              | `PageHero`     |
| `privacy-policy.json` | Body as `paragraphs[]` | `loadPrivacyPolicyPage()` → `parsePrivacyPolicyData()` | `ProseSection` |

---

## `/contacts`

| File             | Purpose                                                                                                               | Loaded by                                    | Surfaces on                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------- |
| `page-hero.json` | `contacts` hero                                                                                                       | `loadContactsPage()`                         | `PageHero`                                           |
| `contacts.json`  | Contact block labels, `serviceCategories` for select, full inquiry `form` labels (including submitting + placeholder) | `loadContactsPage()` → `parseContactsJson()` | `ContactDetails`, `InquiryForm`, `InquiryFormFields` |

Phone/email values come from env via `readPublicContactInfo()`, not from this JSON.

---

## Quick map: loader → files

| Loader (`src/site/...`)    | Content files                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `loadSiteMeta`             | `site-meta.json`                                                                             |
| `loadSiteChrome`           | `navigation.json`, `footer.json`, `chrome-ui.json`, `site-meta.json` (brand)                 |
| `loadHomePage`             | `home-hero.json`, `trust-points.json`, `services.json`, `projects.json`, `testimonials.json` |
| `loadServicesPage`         | `page-hero.json`, `services.json`                                                            |
| `loadProjectsPage`         | `page-hero.json`                                                                             |
| `loadPriceListPage`        | `page-hero.json`, `pricing-page.json`, + catalog/labels via pricing modules                  |
| `loadPricingCatalog`       | `list-of-prices.json`                                                                        |
| `loadPricingDisplayLabels` | `pricing-display-labels.json`                                                                |
| `loadCalculatorPage`       | `calculator-page.json`, `calculator/bathroom.json`, + catalog                                |
| `loadAboutPage`            | `page-hero.json`, `about.json`                                                               |
| `loadPrivacyPolicyPage`    | `page-hero.json`, `privacy-policy.json`                                                      |
| `loadContactsPage`         | `page-hero.json`, `contacts.json`                                                            |

Smoke coverage: `scripts/content-audit/smokeSiteLoaders.ts` runs the page loaders above in CI-style checks together with `pnpm test:audit`.
