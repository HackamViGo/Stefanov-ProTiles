---
kind: standard
id: design-system
title: "Design system — Stefanov ProTiles"
status: active
created: 2026-11-03
updated: 2026-11-20
audit_commit: d1d75018301093c0225c9f8ec25e62aebe2fe592
owner: human
related:
  - TREE.md
  - ARCHITECTURE.md
  - docs/guides/agent-reference-ui-architecture.md
  - docs/standards/naming.md
  - project.config.json
  - stylelint.config.mjs
  - src/ui/CSS/globals.css
  - src/app/layout.tsx
  - src/ui/hooks/site/useThemeChoice.ts
  - src/ui/hooks/site/useMobileHeaderNav.ts
  - src/contracts/site/themeChoice.ts
  - src/ui/components/templates/site/SiteShellTemplate.tsx
  - src/ui/components/templates/home/HomePageTemplate.tsx
  - src/ui/components/organisms/site/SiteHeader.tsx
  - src/ui/components/organisms/site/SiteFooter.tsx
  - src/ui/components/organisms/shared/PageHero.tsx
  - src/ui/components/atoms/Button.tsx
  - src/ui/components/atoms/Badge.tsx
  - src/ui/components/molecules/calculator/CategoryIcon.tsx
  - src/ui/components/atoms/Container.tsx
  - src/ui/components/atoms/NumberField.tsx
  - src/ui/components/atoms/OptionButton.tsx
  - src/ui/components/atoms/ProgressBar.tsx
  - src/ui/components/molecules/SectionHeading.tsx
  - docs/standards/tsdoc.md
  - src/app/calculator/page.tsx
  - src/ui/components/templates/calculator/CalculatorPageTemplate.tsx
  - src/ui/components/organisms/calculator/CalculatorWorkspace.tsx
  - src/ui/hooks/calculator/useCalculatorFlow.ts
  - src/ui/hooks/contacts/useInquiryForm.ts
  - src/ui/components/molecules/inquiryCalculatorHandoffFields.tsx
---

## Agent source of truth (audit)

Artifacts: `/devtools/Projects/review-artifacts/audit-20261120/` (`clone-register.csv`,
`audit-design-tokens.log`, CSS `wc` in audit report).

### 1. Purpose

Read before UI/CSS/token changes; update **CURRENT STATE** and **STEP LOG** after
each design step. Visual inventory tables below stay the catalog; counts and gaps
are in §3.

### 2. Target state

- **Tokens:** canonical definitions in `src/ui/CSS/tokens/`; site CSS uses
  **semantic** `--color-*` / gradients only (no hex in `site/`).
- **CSS entry:** single list in [`globals.css`](src/ui/CSS/globals.css) — Tailwind,
  `tokens.css`, `site/*.css`, route sheets such as
  [`projects/gallery.css`](src/ui/CSS/projects/gallery.css).
- **Shared rules:** duplicate selectors merge into one group in the owning
  `site/` sheet (or shared partial imported once); no copy-paste blocks across
  `sections.css` / `calculator.css` / `gallery.css`.
- **Components:** five levels per [ARCHITECTURE.md](ARCHITECTURE.md); catalog
  tables in this file list purpose and variants; no raw literals in TSX.
- **Gates:** `pnpm run audit:design-tokens`, `lint:css-unused`, stylelint,
  jscpd on `*.css` (strict at 3/60 today).

### 3. Current state (2026-11-20, `d1d7501`)

| Measure                             | Value                                                                                                                | Evidence                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| CSS files scanned (jscpd)           | **17**, **3594** lines                                                                                               | `jscpd-60-baseline.log`                            |
| jscpd CSS clones @ 3/30             | **45** (**231** dup lines, **5.64%** tokens)                                                                         | `jscpd-30` console summary                         |
| Hex literals in `src/ui/CSS` (grep) | **23** matches, all in `tokens/primitives.css`                                                                       | `rg '#[0-9a-fA-F]' src/ui/CSS` — **OK** (GAP none) |
| `audit:design-tokens`               | **0** findings                                                                                                       | `audit-design-tokens.log`                          |
| `lint:css-unused`                   | no unused site selectors                                                                                             | `css-unused-baseline.log`                          |
| Sheet sizes (lines)                 | `calculator.css` **886**, `sections.css` **856**, `gallery.css` **403**, `inquiry.css` **260**, `header.css` **205** | `wc -l` → **GAP** F-003 (jscpd CSS clones)         |
| Component counts                    | atoms **13**, molecules **38**, organisms **23**, templates **11**                                                   | same as ARCHITECTURE §3                            |

### 4. Open decisions

- **OD-001:** Tighten jscpd to 30 tokens — owner **ДА** (pairs with CSS/TS dedupe
  steps in artifact `step-plan.md`).
- **OD-002:** Split vs merge large sheets (`sections.css`, `calculator.css`) —
  owner chooses file structure vs clone count.

### 5. Step log

| Step  | Date       | Commit | Change                    | Before → after                      | Verified           |
| ----- | ---------- | ------ | ------------------------- | ----------------------------------- | ------------------ |
| S-000 | 2026-11-20 | (none) | Audit baseline documented | CSS jscpd @3/30: **45** clone pairs | gates in artifacts |

---

## Design system

Authoritative description of **how the site UI looks and is organized today**.
Folder rules and the four columns (Data | Logic | Contracts | UI) live in
`TREE.md` and `ARCHITECTURE.md`. **Copy and URLs** live in `content/` JSON;
components and templates stay in English and receive props from Logic at the
page seam.

**Token values and CSS ownership:** `src/ui/CSS/tokens/` (primitives, scale,
themes) and the mapping tables in
[`src/ui/CSS/tokens/README.md`](src/ui/CSS/tokens/README.md). **Site
presentation CSS:** `src/ui/CSS/site/*.css`, imported from
[`src/ui/CSS/globals.css`](src/ui/CSS/globals.css) (pulled in by
[`src/app/layout.tsx`](src/app/layout.tsx)). Components must not introduce raw
hex/rgb or ad hoc pixel literals in TSX; style with classes backed by semantic
tokens (`--color-*`, `--gradient-*`, etc.).

**Quality gate:** `pnpm run audit:design-tokens` and
`tests/audit/designTokens.test.ts` (unused tokens, tier leaks). Run
`pnpm run check` before merging UI changes.

Target: **WCAG 2.2 AA** (focus rings, 16px minimum on form inputs, contrast via
semantic tokens).

## Five UI levels

Level roles, import direction, and size caps are in
[ARCHITECTURE.md](ARCHITECTURE.md). The sections below list the components
that exist today.

## Global shell (every route)

Chrome is **not** part of `HomePageTemplate` or other route templates.

1. [`src/app/layout.tsx`](src/app/layout.tsx) loads fonts, theme boot script,
   `loadSiteMeta()`, and `loadSiteChrome()`.
2. [`SiteShellTemplate`](src/ui/components/templates/site/SiteShellTemplate.tsx)
   renders `SiteHeader`, `<main id="main">`, and `SiteFooter`.
3. Route `page.tsx` children render **inside** `main` only.

**Home** uses full-bleed [`Hero`](src/ui/components/organisms/home/Hero.tsx).
**Inner routes** start with
[`PageHero`](src/ui/components/organisms/shared/PageHero.tsx) (eyebrow, H1,
lead).

Header active link:
[`SiteHeader`](src/ui/components/organisms/site/SiteHeader.tsx) +
`usePathname()`. Mobile nav:
[`useMobileHeaderNav`](src/ui/hooks/site/useMobileHeaderNav.ts). A11y labels and
theme menu copy: [`content/site/chrome-ui.json`](content/site/chrome-ui.json)
via `parseChromeUi` / chrome loaders.

Public routes (canonical paths in [`project.config.json`](project.config.json)):
`/`, `/services`, `/projects`, `/price-list`, `/about-us`, `/contacts`,
`/calculator`, `/privacy-policy`.

## CSS layers

Import order in [`src/ui/CSS/globals.css`](src/ui/CSS/globals.css):

1. Tailwind (`@import "tailwindcss"`)
2. `src/ui/CSS/tokens.css` → `tokens/index.css` (primitives, themes)
3. Site sheets: `base`, `brand`, `header`, `theme-menu`, `buttons`, `hero`,
   `sections`, `footer`, `pricing`, `inquiry`, `calculator`, plus
   `projects/gallery.css`

### Rules

- `src/ui/CSS/` is the sole CSS root (**CSS** folder name only; no `.ts` /
  `.tsx` here).
- `src/ui/CSS/site/*.css` uses **semantic** tokens from `themes.css`, not
  `--primitive-*` literals.
- New route-specific styling: add or extend a sheet under `site/` and import it
  from `globals.css` when the feature ships.

### Theme resolution

- User choice: `light` | `dark` | `system`
  ([`ThemeChoice`](src/contracts/site/themeChoice.ts)).
- Persistence and DOM:
  [`src/ui/hooks/site/useThemeChoice.ts`](src/ui/hooks/site/useThemeChoice.ts)
  (`localStorage` key `stefanov-theme`, `data-theme` and `data-themeChoice` on
  `<html>`).
- Inline boot: `themeBootScript` in layout (avoids flash).
- Resolved palette:
  [`src/ui/CSS/tokens/themes.css`](src/ui/CSS/tokens/themes.css)
  (`[data-theme="light"]` / `[data-theme="dark"]`).

Semantic groups include: page background/surface, text/muted, accent and
accent-text, borders, header and footer chrome, hero foreground on photo scrim,
gradients (`--gradient-gold`, `--gradient-gold-text`,
`--gradient-hero-overlay`), shadows, focus/selection, form/textarea, danger.

Primitives (palette, radii, container, header height):
[`src/ui/CSS/tokens/primitives.css`](src/ui/CSS/tokens/primitives.css).

### Typography and global layout

From [`src/ui/CSS/site/base.css`](src/ui/CSS/site/base.css) and section sheets:

- Body: `1rem`, Inter (`--font-sans`), line-height **1.6**;
  `padding-top: var(--header-height)` (**6rem**).
- Headings (h1–h3, `.section-heading`, `.page-hero h1`, feature/CTA titles):
  Playfair (`--font-serif`), weight **600**, letter-spacing **-0.02em**,
  line-height **1.12**.
- Container (`.container` / `Container` atom):
  `min(var(--container-max), calc(100% - clamp(1.5rem, 4vw, 3rem)))`, max
  **1440px**.
- Section vertical rhythm: `--section-padding-y: clamp(3.75rem, 6vw, 6rem)`.
- Focus: `--focus-ring-width` **2px**, offset **3px**, `:focus-visible` only,
  color `--color-focus`.
- `prefers-reduced-motion`: no transitions; button hover lift disabled in
  `buttons.css` / `sections.css`.

Detailed type scale and per-component sizes live in `sections.css`, `hero.css`,
`header.css`, etc.; see token README consumer tables when touching a sheet.

### Breakpoints (in site CSS)

| Breakpoint             | Typical effect                                                     |
| ---------------------- | ------------------------------------------------------------------ |
| **≤750px**             | Single-column marketing grids, footer stack, hero side note hidden |
| **≤1023px**            | Mobile header panel; theme menu in panel; compact brand lockup     |
| **≥1024px**            | Desktop inline nav                                                 |
| **≤1100px**            | Services grid drops to 2 columns (from 4)                          |
| **≥960px / 768px / …** | Contacts layout (see `inquiry.css`)                                |

## Atoms

| Component         | File                      | Notes                                                                      |
| ----------------- | ------------------------- | -------------------------------------------------------------------------- |
| **Button**        | `atoms/Button.tsx`        | Classes `.button`, variants primary/secondary/text; see `site/buttons.css` |
| **Container**     | `atoms/Container.tsx`     | `.container` wrapper                                                       |
| **NavLink**       | `atoms/NavLink.tsx`       | Header/footer links; `aria-current="page"`                                 |
| **SkipLink**      | `atoms/SkipLink.tsx`      | Skip to `#main`; label from chrome UI Data                                 |
| **Panel**         | `atoms/Panel.tsx`         | Generic surfaced panel                                                     |
| **ThemeMenuIcon** | `atoms/ThemeMenuIcon.tsx` | Icons for theme menu options                                               |
| **OptionButton**  | `atoms/OptionButton.tsx`  | Calculator card control; see `site/calculator.css`                         |
| **NumberField**   | `atoms/NumberField.tsx`   | Calculator quantity input                                                  |
| **Badge**         | `atoms/Badge.tsx`         | Calculator inspection / quotation / included / gift labels                 |
| **ProgressBar**   | `atoms/ProgressBar.tsx`   | Calculator step segments                                                   |

Calculator **CategoryIcon** lives under `molecules/calculator/CategoryIcon.tsx`
(decorative branch icon).

Form controls for contacts use **`InquiryFormFields`** (molecule) +
`site/inquiry.css`; there is no separate Input atom yet.

## Molecules

| Component                          | File                                           | Notes                                                  |
| ---------------------------------- | ---------------------------------------------- | ------------------------------------------------------ |
| **SectionHeading**                 | `molecules/SectionHeading.tsx`                 | Eyebrow + title + optional lead                        |
| **BrandLockup**                    | `molecules/BrandLockup.tsx`                    | Mark + name/tagline; `site/brand.css`                  |
| **ThemeMenu**                      | `molecules/ThemeMenu.tsx`                      | Labels from props (chrome-ui JSON)                     |
| **ServiceCard**                    | `molecules/ServiceCard.tsx`                    | Service tile with image                                |
| **ContactDetails**                 | `molecules/ContactDetails.tsx`                 | Contacts sidebar block                                 |
| **InquiryFormFields**              | `molecules/InquiryFormFields.tsx`              | Named fields for inquiry form                          |
| **PriceCatalogSection**            | `molecules/PriceCatalogSection.tsx`            | One catalog section table                              |
| **EmptyState**                     | `molecules/EmptyState.tsx`                     | Generic empty message block                            |
| **Calculator** (folder)            | `molecules/calculator/*`                       | Step, offer panel, option cards; `site/calculator.css` |
| **InquiryCalculatorHandoffFields** | `molecules/inquiryCalculatorHandoffFields.tsx` | Hidden calculator fields on contacts                   |

## Organisms

Grouped by folder under `src/ui/components/organisms/`.

### `site/`

| Component      | Role                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------- |
| **SiteHeader** | Fixed header, nav, contact CTA, theme menu (desktop vs mobile rules in `site/header.css`) |
| **SiteFooter** | Footer grid, links, copyright; colors from `--color-footer-*` per theme                   |

### `home/` (route `/` only)

| Component          | Role                                                   |
| ------------------ | ------------------------------------------------------ |
| **Hero**           | Full-bleed hero image, scrim, CTAs, optional side chip |
| **TrustStrip**     | Three trust points                                     |
| **ProcessSection** | Inverse feature grid + steps                           |
| **ProjectGallery** | Project thumbnails                                     |
| **Testimonials**   | Testimonial cards                                      |

### `services/`

| Component        | Role                                                |
| ---------------- | --------------------------------------------------- |
| **ServicesGrid** | Grid of `ServiceCard`; `variant="home"` or `"page"` |

### `shared/`

| Component        | Role                                                        |
| ---------------- | ----------------------------------------------------------- |
| **PageHero**     | Inner-page title band (`.page-hero` in `site/sections.css`) |
| **CtaBanner**    | Section or panel CTA band (home final CTA and similar)      |
| **ProseSection** | Long-form prose (about, privacy)                            |

### `projects/`

| Component                | Role                    |
| ------------------------ | ----------------------- |
| **ProjectsEmptySection** | Empty portfolio message |

### `price-list/`

| Component                  | Role                                |
| -------------------------- | ----------------------------------- |
| **PriceListSiliconePanel** | Silicone note under price-list hero |
| **PriceCatalogBlocks**     | Full catalog section layout         |

### `contacts/`

| Component              | Role                                  |
| ---------------------- | ------------------------------------- |
| **ContactsPageLayout** | Two-column contact layout wrapper     |
| **InquiryForm**        | Client form posting to `/api/inquiry` |

### `calculator/`

| Component               | Role                                                          |
| ----------------------- | ------------------------------------------------------------- |
| **CalculatorWorkspace** | Client wizard shell (picker, steps, final offer, inquiry CTA) |

## Templates and pages

Templates arrange organisms only. Each public route’s `page.tsx` calls one Logic
loader and spreads the result into one template (target ≤60 lines).

| Template                      | Route             | Main organisms                                                                          |
| ----------------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| **SiteShellTemplate**         | (layout)          | SiteHeader, main slot, SiteFooter                                                       |
| **HomePageTemplate**          | `/`               | Hero, TrustStrip, ServicesGrid, ProcessSection, CtaBanner, ProjectGallery, Testimonials |
| **ServicesPageTemplate**      | `/services`       | PageHero, ServicesGrid                                                                  |
| **ProjectsPageTemplate**      | `/projects`       | PageHero, ProjectsEmptySection                                                          |
| **AboutUsPageTemplate**       | `/about-us`       | PageHero, ProseSection                                                                  |
| **PrivacyPolicyPageTemplate** | `/privacy-policy` | PageHero, ProseSection                                                                  |
| **PriceListPageTemplate**     | `/price-list`     | PageHero, PriceListSiliconePanel, PriceCatalogBlocks                                    |
| **ContactsPageTemplate**      | `/contacts`       | PageHero, ContactsPageLayout, InquiryForm                                               |
| **CalculatorPageTemplate**    | `/calculator`     | PageHero, CalculatorWorkspace                                                           |

## Client hooks (UI)

| Hook                   | File                                           | Role                                          |
| ---------------------- | ---------------------------------------------- | --------------------------------------------- |
| **useThemeChoice**     | `src/ui/hooks/site/useThemeChoice.ts`          | Read/apply theme; boot script export          |
| **useMobileHeaderNav** | `src/ui/hooks/site/useMobileHeaderNav.ts`      | Open/close mobile nav; `body.mobile-nav-open` |
| **useCalculatorFlow**  | `src/ui/hooks/calculator/useCalculatorFlow.ts` | Wizard state, live estimate, navigation       |
| **useInquiryForm**     | `src/ui/hooks/contacts/useInquiryForm.ts`      | Contacts form + calculator query hand-off     |

Hooks may call fetch/API; they must not import `src/logic/` or read `content/`.

## Adding or changing UI

1. Classify the piece using the five levels (see local/gitignored
   `.cursor/rules/architecture.mdc` when present; otherwise
   [ARCHITECTURE.md](ARCHITECTURE.md) and
   [ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md)).
2. Reuse an existing atom or molecule before inventing a variant.
3. Map visuals to semantic tokens; extend `themes.css` / `primitives.css` if a
   new role is needed, then wire site CSS.
4. Register new Data paths in `project.config.json` when copy moves to JSON.
5. Run `pnpm run check` and design-token audit tests.

When this document and the codebase disagree, **the codebase wins** until this
file is updated deliberately.
