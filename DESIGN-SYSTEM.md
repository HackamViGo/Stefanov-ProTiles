---
kind: standard
id: design-system
title: "Design system — Stefanov ProTiles"
status: active
created: 2026-11-03
updated: 2026-11-26
owner: human
related:
  - ARCHITECTURE.md
  - docs/guides/agent-reference-ui-architecture.md
  - docs/reference/calculator-ui-inventory.md
  - docs/reference/STATE.md
  - docs/reference/system-design.md
  - docs/reference/calculator-target-ui-rebuild.md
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
  - src/ui/components/organisms/calculator/CalculatorSessionProvider.tsx
  - src/ui/components/organisms/calculator/CalculatorStep.tsx
  - src/ui/components/organisms/calculator/CalculatorOffer.tsx
  - src/ui/hooks/calculator/useCalculatorFlow.ts
  - src/ui/hooks/contacts/useInquiryForm.ts
  - src/ui/components/molecules/inquiryCalculatorHandoffFields.tsx
---

## Design system

Authoritative description of **how the site UI looks and is organized today**.
Folder rules and the four columns (Data | Logic | Contracts | UI) live in
`ARCHITECTURE.md`. **Copy and URLs** live in `content/` JSON;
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

Atomic levels and workflows:
`.cursor/skills/frontend/SKILL.md` and `reference/atomic/*.md`. Size caps:
[docs/standards/eslint-size-limits.md](docs/standards/eslint-size-limits.md).
Columns and page seam: [ARCHITECTURE.md](ARCHITECTURE.md).

Import direction (downward only): page → template → organism → molecule → atom.
Atom imports no other component. Molecule uses only atoms. Organism: atoms +
molecules (+ hooks). Template: atoms + molecules + organisms; no state and no
real copy. Molecule→molecule and organism→organism imports are forbidden;
composition happens in the template. There is no generic Card atom — cards are
molecules or sections built from molecules.

| Level    | May import                       | May not import                                       |
| -------- | -------------------------------- | ---------------------------------------------------- |
| Atom     | no other component               | molecule, organism, template, `src/logic`, `src/app` |
| Molecule | atoms (local `useState` is fine) | molecule, organism, template, `src/logic`, `src/app` |
| Organism | atoms, molecules, `src/ui/hooks` | other organisms, template, `src/logic`, `src/app`    |
| Template | atoms, molecules, organisms      | `src/logic`, `src/app`, any hook or state            |

The inventory sections below list the components that exist today.

## Hero naming (home vs inner site routes)

| Name       | CSS          | Route            | Role                                                 |
| ---------- | ------------ | ---------------- | ---------------------------------------------------- |
| `Hero`     | `.hero`      | `/` only         | Full-bleed home hero (`organisms/home/Hero.tsx`)     |
| `PageHero` | `.page-hero` | All other routes | Compact title band (`organisms/shared/PageHero.tsx`) |

Do not reuse `Hero` on inner routes or `PageHero` on home.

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
3. Site sheets under `src/ui/CSS/site/`: `base`, `brand`, `header`,

   `theme-menu`, `buttons`, `hero`, `sections`, `footer`, `pricing`, `inquiry`,
   `calculator` (and additional `site/*.css` sheets as routes ship — each
   imported once from `globals.css`).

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

| Breakpoint             | Typical effect                                                 |
| ---------------------- | -------------------------------------------------------------- |
| **≤750px**             | Single-column site grids, footer stack, hero side note hidden  |
| **≤1023px**            | Mobile header panel; theme menu in panel; compact brand lockup |
| **≥1024px**            | Desktop inline nav                                             |
| **≤1100px**            | Services grid drops to 2 columns (from 4)                      |
| **≥960px / 768px / …** | Contacts layout (see `inquiry.css`)                            |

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

Form controls for contacts use `InquiryFormFields` (molecule) +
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
| **Calculator** (folder)            | `molecules/calculator/`*                       | Step, offer panel, option cards; `site/calculator.css` |
| **InquiryCalculatorHandoffFields** | `molecules/inquiryCalculatorHandoffFields.tsx` | Hidden calculator fields on contacts                   |

## Organisms

Grouped by folder under `src/ui/components/organisms/`.

### `site/`

| Component      | Role                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------- |
| **SiteHeader** | Fixed header, nav, contact CTA, theme menu (desktop vs mobile rules in `site/header.css`) |
| **SiteFooter** | Footer grid, links, copyright; colors from `--color-footer-`* per theme                   |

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

| Component              | Role                                                                    |
| ---------------------- | ----------------------------------------------------------------------- |
| **PriceCatalogBlocks** | Catalog sections; bathroom silicone footnote under the bathroom section |

### `contacts/`

| Component              | Role                                  |
| ---------------------- | ------------------------------------- |
| **ContactsPageLayout** | Two-column contact layout wrapper     |
| **InquiryForm**        | Client form posting to `/api/inquiry` |

### `calculator/`

| Component                     | Role                                              |
| ----------------------------- | ------------------------------------------------- |
| **CalculatorSessionProvider** | Client session shell and shared runtime state     |
| **CalculatorStep**            | Branch picker and active Step input               |
| **CalculatorOffer**           | Live/final Offer output and Contacts hand-off CTA |

## Templates and pages

Templates arrange organisms only. Each public route’s `page.tsx` calls one Logic
loader and spreads the result into one template. Page and layout size caps:
[eslint-size-limits.md](docs/standards/eslint-size-limits.md).

| Template                      | Route             | Main organisms                                                                          |
| ----------------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| **SiteShellTemplate**         | (layout)          | SiteHeader, main slot, SiteFooter                                                       |
| **HomePageTemplate**          | `/`               | Hero, TrustStrip, ServicesGrid, ProcessSection, CtaBanner, ProjectGallery, Testimonials |
| **ServicesPageTemplate**      | `/services`       | PageHero, ServicesGrid                                                                  |
| **ProjectsPageTemplate**      | `/projects`       | ProjectsEmptySection or ProjectsGalleryWorkspace                                        |
| **AboutUsPageTemplate**       | `/about-us`       | PageHero, ProseSection                                                                  |
| **PrivacyPolicyPageTemplate** | `/privacy-policy` | PageHero, ProseSection                                                                  |
| **PriceListPageTemplate**     | `/price-list`     | PageHero, PriceCatalogBlocks                                                            |
| **ContactsPageTemplate**      | `/contacts`       | PageHero, ContactsPageLayout, InquiryForm                                               |
| **CalculatorPageTemplate**    | `/calculator`     | PageHero, CalculatorSessionProvider, CalculatorStep, CalculatorOffer                    |

## Client hooks (UI)

| Hook                   | File                                           | Role                                          |
| ---------------------- | ---------------------------------------------- | --------------------------------------------- |
| **useThemeChoice**     | `src/ui/hooks/site/useThemeChoice.ts`          | Read/apply theme; boot script export          |
| **useMobileHeaderNav** | `src/ui/hooks/site/useMobileHeaderNav.ts`      | Open/close mobile nav; `body.mobile-nav-open` |
| **useCalculatorFlow**  | `src/ui/hooks/calculator/useCalculatorFlow.ts` | Wizard state, live estimate, navigation       |
| **useInquiryForm**     | `src/ui/hooks/contacts/useInquiryForm.ts`      | Contacts form + calculator query hand-off     |

Hooks may call fetch/API; they must not import `src/logic/` or read `content/`.

## Adding or changing UI

1. Classify the piece using the five levels:
   [`.cursor/skills/frontend/SKILL.md`](.cursor/skills/frontend/SKILL.md)
   (`reference/atomic/*`), [ARCHITECTURE.md](ARCHITECTURE.md) for imports, and
   [eslint-size-limits.md](docs/standards/eslint-size-limits.md) for size.

2. Reuse an existing atom or molecule before inventing a variant.
3. Map visuals to semantic tokens; extend `themes.css` / `primitives.css` if a

   new role is needed, then wire site CSS.

4. Register new Data paths in `project.config.json` when copy moves to JSON.
5. Run `pnpm run check` and design-token audit tests.
