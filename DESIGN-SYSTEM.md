---
kind: standard
id: design-system
title: "Design system — Stefanov ProTiles"
status: active
created: 2026-11-03
updated: 2026-12-15
owner: human
related:
  - ARCHITECTURE.md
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
  - src/ui/components/atoms/Container.tsx
  - src/ui/components/molecules/SectionHeading.tsx
  - docs/standards/tsdoc.md
---

## Design system

Authoritative description of **how the site UI looks and is organized today**,
plus SPEC §6 calculator names, each marked **exists** or **planned**. Folder
rules and the four columns live in [ARCHITECTURE.md](ARCHITECTURE.md). **Copy
and URLs** live in `content/` JSON;
components and templates stay in English and receive props from Logic at the
page seam.

**Token values and CSS ownership:** `src/ui/CSS/tokens/` (primitives, scale,
themes). **Site
presentation CSS:** `src/ui/CSS/site/*.css` and route sheets under
`src/ui/CSS/projects/`, imported from
[`src/ui/CSS/globals.css`](src/ui/CSS/globals.css) (pulled in by
[`src/app/layout.tsx`](src/app/layout.tsx)). Components must not introduce raw
hex/rgb or ad hoc pixel literals in TSX; style with classes backed by semantic
tokens (`--color-*`, `--gradient-*`, etc.).

**Quality gate:** `pnpm run check:commit` (stylelint, ESLint, knip, jscpd and
the rest of `docs/reference/gates.md` section 2) before merging UI changes.

Target: **WCAG 2.2 AA** (focus rings, 16px minimum on form inputs, contrast via
semantic tokens).

## Five UI levels

Atomic levels and workflows:
`.claude/skills/frontend/SKILL.md` and `reference/atomic/*.md`. Function size
and shape limits (complexity 12, max params 4, max depth 3, function length):
`eslint.config.mjs` and [docs/reference/gates.md](docs/reference/gates.md) —
there is **no per-file line cap** (`C2-10`). Columns and page seam:
[ARCHITECTURE.md](ARCHITECTURE.md).

Import direction and per-level imports (`C2-1`):
[ARCHITECTURE.md](ARCHITECTURE.md).

**Templates** hold no local state or business logic and never import another
template, `src/logic`, or `src/app`. `BranchTemplate` calls `useQuestionBoard`
once and passes props only (`C3-8`); all other templates are stateless
composition.

`C2-7` `QuantityInput` is used only inside `QuantityCard`. No other file
imports it. Every numeric field, including area, is a `QuantityCard`.

Composition: molecule→molecule and organism→organism imports are forbidden;
build screens in the template. There is no generic Card atom.

The inventory below lists **site** components that exist today and SPEC §6
calculator names, each marked **exists** or **planned**.

## Hero naming (home vs inner site routes)

| Name       | CSS          | Route                         | Role                                                          |
| ---------- | ------------ | ----------------------------- | ------------------------------------------------------------- |
| `Hero`     | `.hero`      | `/` only                      | Full-bleed home hero (`organisms/home/Hero.tsx`) — **exists** |
| `PageHero` | `.page-hero` | Inner routes + calculator hub | Title band (`organisms/shared/PageHero.tsx`) — **exists**     |

Do not reuse `Hero` on inner routes or `PageHero` on home.

**PageHero modes (`C3-7`):** the mode follows the viewport on every inner
page, by CSS only. Below 768px: compact (reduced height and title size, no
eyebrow, lead kept). From 768px: full band (eyebrow, H1, optional lead).
`PageHero` has no mode prop; no page picks the mode.

## Global shell (every route)

Chrome is **not** part of `HomePageTemplate` or other route templates.

1. [`src/app/layout.tsx`](src/app/layout.tsx) loads fonts, theme boot script,
   `loadSiteMeta()`, and `loadSiteChrome()`.
2. [`SiteShellTemplate`](src/ui/components/templates/site/SiteShellTemplate.tsx)
   renders `SiteHeader`, `<main id="main">`, and `SiteFooter`.
3. Route `page.tsx` children render **inside** `main` only.

**Home** uses full-bleed [`Hero`](src/ui/components/organisms/home/Hero.tsx).
**Inner routes** start with [`PageHero`](src/ui/components/organisms/shared/PageHero.tsx).

Header active link:
[`SiteHeader`](src/ui/components/organisms/site/SiteHeader.tsx) +
`usePathname()`. Mobile nav:
[`useMobileHeaderNav`](src/ui/hooks/site/useMobileHeaderNav.ts). A11y labels and
theme menu copy: [`content/site/chrome-ui.json`](content/site/chrome-ui.json)
via `parseChromeUi` / chrome loaders. Header right side: the call pill (round
handset from 1024 to 1199 px) and „Заявете оглед“; below 1024 px the row is ☰,
logo, handset, CTA. The theme menu lives in the footer and in the mobile drawer
(`docs/pages/header/rules.md`).

Public routes: see `project.config.json` → `ui.routes` (registry refresh is
issue #68).

## CSS layers

Import order in [`src/ui/CSS/globals.css`](src/ui/CSS/globals.css) (today):

1. `@import "tailwindcss"`
2. `./tokens.css`
3. `./icons/icons.css`
4. `./site/base.css`
5. `./site/brand.css`
6. `./site/header.css`
7. `./site/theme-menu.css`
8. `./site/buttons.css`
9. `./site/hero.css`
10. `./site/sections.css`
11. `./services/detail.css`
12. `./home/projects-reviews.css`
13. `./services/reveal.css`
14. `./site/footer.css`
15. `./atoms/status-badge.css`
16. `./price-list/catalog.css`
17. `./calculator/controls.css`
18. `./calculator/layout.css`
19. `./contacts/layout.css`
20. `./contacts/form.css`
21. `./contacts/handoff.css`
22. `./contacts/contact-button.css`
23. `./projects/gallery.css`

`./site/pricing.css` and `./site/calculator.css` were removed in issues before
`<price-list>`; catalog styling lives under `./price-list/`.

### Rules

- `src/ui/CSS/` is the sole CSS root (**CSS** folder name only; no `.ts` /
  `.tsx` here).
- `src/ui/CSS/site/*.css` uses **semantic** tokens from `themes.css`, not
  `--primitive-*` literals.
- New route-specific styling: add or extend a sheet under `site/` or
  `projects/` and import it once from `globals.css` when the feature ships.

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
`header.css`, etc.; find a token's users with `rg "var\(--<token>\)" src/ui/CSS`.

### Breakpoints (in site CSS)

| Breakpoint             | Typical effect                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------- |
| **≤750px**             | Single-column site grids, footer stack, hero side note hidden                         |
| **≤1023px**            | Mobile header row (☰, logo, handset, CTA) with fluid sizes; theme menu in the drawer |
| **≥1024px**            | Desktop inline nav                                                                    |
| **≥900px**             | Service pages: two-column band grid, end buttons in one row, reveal tied to the text  |
| **≤1100px**            | Services grid drops to 2 columns (from 4)                                             |
| **≥960px / 768px / …** | Contacts layout (`contacts/layout.css`)                                               |

## Atoms

Site atoms (**exists** unless noted). SPEC §6 calculator atoms marked.

| Component               | File                            | Notes                                                    |
| ----------------------- | ------------------------------- | -------------------------------------------------------- |
| **Button**              | `atoms/Button.tsx`              | exists; primary / secondary / text                       |
| **Container**           | `atoms/Container.tsx`           | exists; `.container` wrapper                             |
| **NavLink**             | `atoms/NavLink.tsx`             | exists; header/footer links                              |
| **SkipLink**            | `atoms/SkipLink.tsx`            | exists; skip to `#main`                                  |
| **Panel**               | `atoms/Panel.tsx`               | exists; generic surfaced panel                           |
| **ThemeMenuIcon**       | `atoms/ThemeMenuIcon.tsx`       | exists; theme menu icons                                 |
| **MenuIcon**            | `atoms/MenuIcon.tsx`            | exists; three-line icon of the mobile header menu button |
| **MediaImage**          | `atoms/MediaImage.tsx`          | exists; responsive media wrapper                         |
| **AboutUsStandardIcon** | `atoms/AboutUsStandardIcon.tsx` | exists; about-us list icons                              |
| **ProjectGalleryIcon**  | `atoms/ProjectGalleryIcon.tsx`  | exists; project gallery chrome                           |
| **BranchButton**        | `atoms/BranchButton.tsx`        | exists; SPEC §6 hub tile control                         |
| **JsonLdScript**        | `atoms/JsonLdScript.tsx`        | exists; renders a JSON-LD `<script>` (Home, Contacts)    |
| **BranchIcon**          | `atoms/BranchIcon.tsx`          | exists; SPEC §6 hub category icon                        |
| **SelectionBox**        | `atoms/SelectionBox.tsx`        | exists; SPEC §6 choice shell                             |
| **StatusBadge**         | `atoms/StatusBadge.tsx`         | exists; muted variant lights up on parent hover (`C6-3`) |
| **QuantityInput**       | `atoms/QuantityInput.tsx`       | exists; SPEC §6; `QuantityCard` only                     |
| **ProgressStrip**       | `atoms/ProgressStrip.tsx`       | exists; SPEC §6 step segments                            |
| **StepIndex**           | `atoms/StepIndex.tsx`           | exists; SPEC §6 `n/N` label                              |
| **StepTitle**           | `atoms/StepTitle.tsx`           | exists; SPEC §6 step heading                             |
| **GroupTitle**          | `atoms/GroupTitle.tsx`          | exists; SPEC §6 group title                              |

**Button row (every page, `C14-14`).** Two or more pill buttons side by side
always have the same size: wrap them in `.button-row` (`site/buttons.css`).
Each takes the width of the widest label; at 750 px and below they stack at
full width. A `text` button is a link, not a pill: keep it outside the row.
Owner's reason: on a phone the buttons stand one above the other, and a
different width shows much more there.

## Molecules

| Component            | File                             | Notes                                                                                                                                                            |
| -------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SectionHeading**   | `molecules/SectionHeading.tsx`   | exists; eyebrow + title + lead                                                                                                                                   |
| **BrandLockup**      | `molecules/BrandLockup.tsx`      | exists; mark + name/tagline                                                                                                                                      |
| **ThemeMenu**        | `molecules/ThemeMenu.tsx`        | exists; labels from props                                                                                                                                        |
| **ServiceCard**      | `molecules/ServiceCard.tsx`      | exists; service tile with image                                                                                                                                  |
| **EmptyState**       | `molecules/EmptyState.tsx`       | exists; generic empty message                                                                                                                                    |
| **MobileNavDrawer**  | `molecules/MobileNavDrawer.tsx`  | exists; mobile header panel                                                                                                                                      |
| **BeforeAfterSlide** | `molecules/BeforeAfterSlide.tsx` | exists; before/after control                                                                                                                                     |
| **BranchPick**       | `molecules/BranchPick.tsx`       | exists; SPEC §6 hub tile; optional `badge` prop renders a `StatusBadge` („Започната“, „Скоро“)                                                                   |
| **ProgressBar**      | `molecules/ProgressBar.tsx`      | exists; SPEC §6 step progress                                                                                                                                    |
| **QuantityCard**     | `molecules/QuantityCard.tsx`     | exists; the option card; shows QuantityInput when the option has a quantity                                                                                      |
| **SummaryRow**       | `molecules/SummaryRow.tsx`       | exists; SPEC §6 summary line                                                                                                                                     |
| **DecisionDialog**   | `molecules/DecisionDialog.tsx`   | exists; SPEC §6 two `Button`                                                                                                                                     |
| **SummaryBar**       | `molecules/SummaryBar.tsx`       | exists; SPEC §6 mobile summary bar                                                                                                                               |
| **ContactButton**    | `molecules/ContactButton.tsx`    | exists; kind `call` / `mail`, icon + label (uses `Button`, hooks in `hooks/shared`); desktop bubble or Gmail compose, mobile `tel:` / `mailto:` (`K2-4`, `K2-5`) |

Subfolders **`about-us/`**, **`home/`**, **`projects/`**, **`services/`** hold
route-specific molecules (all **exists**); see organism tables for hosts.
`home/ProjectCovers` (cover track, arrows, dots; `C14-10`) and
`home/ReviewStack` (scrollable review box, one-time reveal; `C14-9`) live in
`ProjectsReviews`.

**Icons (`C14-11`):** one set in `public/media/icons/`, drawn by CSS only
(`src/ui/CSS/icons/icons.css`). Markup is
`<span class="site-icon site-icon--<place>" aria-hidden="true">`. A line
icon is an SVG mask filled with `currentcolor`, so it follows the surface. Every
icon is one of these; there are no picture icons and no theme overrides. Used
by the home process steps, `BranchIcon` and `AboutUsStandardIcon`.

## Organisms

Grouped by folder under `src/ui/components/organisms/`.

### `site/`

| Component      | Role                                                  |
| -------------- | ----------------------------------------------------- |
| **SiteHeader** | exists; fixed header, ☰, nav, call pill/handset, CTA |
| **SiteFooter** | exists; footer grid, links, copyright, theme menu     |

### `home/` (route `/` only)

| Component           | Role                                                                       |
| ------------------- | -------------------------------------------------------------------------- |
| **Hero**            | exists; full-bleed home hero                                               |
| **TrustStrip**      | exists; three trust points                                                 |
| **ProcessSection**  | exists; process steps grid                                                 |
| **CtaBanner**       | exists; home final CTA band                                                |
| **ProjectsReviews** | exists; one section: `ProjectCovers` then `ReviewStack` (`C14-1`, `C14-8`) |

### `services/`

| Component                  | Role                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------- |
| **ServicesGrid**           | exists; grid of `ServiceCard` tiles                                                 |
| **ServiceDetailBody**      | exists; intro, then sections and visuals on the band grid, one body for every page  |
| **ServiceDetailEnding**    | exists; gold question, calculator, inspection and call buttons, one line under them |
| **ServiceRevealAnimation** | exists; layer-by-layer reveal (stairs, decking), by scroll or as a timed run        |

A page is a list of **bands** in `content/services/<slug>.json`: a run of
sections and at most one visual (image, before/after compare or reveal). An
image is `landscape` or `portrait`. `visualSide` picks the column from 900px;
`phoneAfterSectionIndex` places the visual on a phone (`-1` after the intro,
`-2` above it). Model and grid placement:
`src/contracts/services/serviceDetailBands.ts`. Styles:
`services/detail.css` and `services/reveal.css`.

A reveal manifest may set `cropHeight` (frame pixels shown, from the top),
`wideRun` (desktop scroll timing) and `phoneAutoplaySeconds` (the phone run
starts by itself). With reduced motion only the final photo shows.

### `about-us/`

| Component        | Role                       |
| ---------------- | -------------------------- |
| **AboutUsStory** | exists; about-us narrative |

### `shared/`

| Component        | Role                                            |
| ---------------- | ----------------------------------------------- |
| **PageHero**     | exists; inner-page title band, mode by viewport |
| **ProseSection** | exists; long-form prose                         |

### `projects/`

| Component                    | Role                            |
| ---------------------------- | ------------------------------- |
| **ProjectsEmptySection**     | exists; empty portfolio message |
| **ProjectsGalleryWorkspace** | exists; gallery workspace host  |

### Calculator (SPEC §6)

| Component         | Role                                                         |
| ----------------- | ------------------------------------------------------------ |
| **BranchPicker**  | exists; hub tiles + resume dialog                            |
| **QuestionBoard** | exists; branch question column                               |
| **SummaryBoard**  | exists; live + final modes + Hook; embedded mode **planned** |

Files: `organisms/calculator/BranchPicker.tsx`, `QuestionBoard.tsx`,
`SummaryBoard.tsx`. The `embedded` mode (on `<contacts>`) is SPEC §12 step 6.

**Channel block (`C6-2`):** WhatsApp, Viber, and phone actions render inside
`SummaryBoard`'s final actions. The phone action reuses `ContactButton`. They
add **no** other component name. Without a phone in env the block is hidden
(`C9.3-5`).

### `price-list/`

| Component            | Role                                      |
| -------------------- | ----------------------------------------- |
| **PriceListCatalog** | exists; ordered catalog sections (`P2-1`) |

### `contacts/`

| Component              | Role                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **ContactsPageLayout** | exists; form slot plus optional embedded SummaryBoard (`K2-1`, `K4-4`): right of the form on desktop, bar above it on mobile |
| **ContactForm**        | exists; contact form and field groups                                                                                        |

## Templates and pages

Each public route’s `page.tsx` calls one Logic loader and passes props to one
template. Function limits: `eslint.config.mjs` (no per-file cap).

| Template                      | Route            | Notes                                |
| ----------------------------- | ---------------- | ------------------------------------ |
| **SiteShellTemplate**         | layout           | exists; header, main, footer         |
| **HomePageTemplate**          | `/`              | exists; home organisms               |
| **ServicesPageTemplate**      | `/uslugi`        | exists; PageHero, ServicesGrid       |
| **ServiceDetailPageTemplate** | `/uslugi/[slug]` | exists; PageHero, body, end block    |
| **ProjectsPageTemplate**      | `/proekti`       | exists; gallery or empty             |
| **AboutUsPageTemplate**       | `/za-nas`        | exists; PageHero, AboutUsStory       |
| **PrivacyPolicyPageTemplate** | `/poveritelnost` | exists; PageHero, ProseSection       |
| **NotFoundTemplate**          | 404              | exists; not-found copy               |
| **PriceListPageTemplate**     | `<price-list>`   | exists; PageHero, PriceListCatalog   |
| **ContactsPageTemplate**      | `<contacts>`     | exists; PageHero, contacts organisms |
| **PickerTemplate**            | `<calculator>`   | exists; PageHero + BranchPicker      |
| **BranchTemplate**            | branch routes    | exists; PageHero + boards            |

```text
hub:      PickerTemplate = PageHero + BranchPicker (4 × BranchPick)
branch:   BranchTemplate = PageHero + QuestionBoard + SummaryBoard
```

## Client hooks (UI)

Hook rules: [ARCHITECTURE.md](ARCHITECTURE.md) (`C2-3`).

### Site and feature hooks (**exists**)

| Hook                              | Path                                                     |
| --------------------------------- | -------------------------------------------------------- |
| **useThemeChoice**                | `src/ui/hooks/site/useThemeChoice.ts`                    |
| **useMobileHeaderNav**            | `src/ui/hooks/site/useMobileHeaderNav.ts`                |
| **useMobileNavDismiss**           | `src/ui/hooks/site/useMobileNavDismiss.ts`               |
| **useMobileNavEdgeGesture**       | `src/ui/hooks/site/useMobileNavEdgeGesture.ts`           |
| **useMobileNavPeekHint**          | `src/ui/hooks/site/useMobileNavPeekHint.ts`              |
| **useScrollReveal**               | `src/ui/hooks/services/useScrollReveal.ts`               |
| **useWideRun**                    | `src/ui/hooks/services/useWideRun.ts`                    |
| **useBeforeAfterSlider**          | `src/ui/hooks/shared/useBeforeAfterSlider.ts`            |
| **useProjectGalleryRoute**        | `src/ui/hooks/projects/useProjectGalleryRoute.ts`        |
| **useProjectGalleryAccordion**    | `src/ui/hooks/projects/useProjectGalleryAccordion.ts`    |
| **useProjectGalleryImagePreload** | `src/ui/hooks/projects/useProjectGalleryImagePreload.ts` |
| **useProjectPhotoLightbox**       | `src/ui/hooks/projects/useProjectPhotoLightbox.ts`       |
| **useProjectCovers**              | `src/ui/hooks/home/useProjectCovers.ts`                  |
| **useRevealOnce**                 | `src/ui/hooks/home/useRevealOnce.ts`                     |

### Calculator hooks (**exists**)

| Hook                 | Path                                          |
| -------------------- | --------------------------------------------- |
| **useQuestionBoard** | `src/ui/hooks/calculator/useQuestionBoard.ts` |
| **useSummaryBoard**  | `src/ui/hooks/calculator/useSummaryBoard.ts`  |

Internal files and rules: [ARCHITECTURE.md](ARCHITECTURE.md) (Calculator
hooks).

## Adding or changing UI

1. Classify the piece using the five levels:
   [`.claude/skills/frontend/SKILL.md`](.claude/skills/frontend/SKILL.md)
   (`reference/atomic/*`), [ARCHITECTURE.md](ARCHITECTURE.md) for imports, and
   `eslint.config.mjs` for function limits.
2. Reuse an existing atom or molecule before inventing a variant.
3. Map visuals to semantic tokens; extend `themes.css` / `primitives.css` if a
   new role is needed, then wire site CSS.
4. Register new Data paths in `project.config.json` when copy moves to JSON.
5. Run `pnpm run check:commit`.
