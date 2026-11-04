---
kind: standard
id: design-system
title: "Design system — Stefanov ProTiles"
status: draft
created: 2026-11-03
updated: 2026-11-04
owner: human
related:
  - TREE.md
  - docs/standards/naming.md
  - stylelint.config.mjs
  - src/theme/themeChoice.ts
  - src/theme/useMobileHeaderNav.ts
  - src/components/atoms/Button.tsx
  - src/components/atoms/Container.tsx
  - src/components/atoms/SectionHeading.tsx
  - src/components/atoms/SkipLink.tsx
  - src/components/molecules/BrandLockup.tsx
  - src/components/molecules/NavLink.tsx
  - src/components/molecules/ThemeMenu.tsx
  - src/components/molecules/ServiceCard.tsx
  - src/components/molecules/NotePanel.tsx
  - src/components/molecules/ContactDetails.tsx
  - src/components/molecules/PriceCatalogSection.tsx
  - src/components/molecules/PriceListCta.tsx
  - src/components/organisms/SiteHeader.tsx
  - src/components/organisms/SiteFooter.tsx
  - src/components/organisms/Hero.tsx
  - src/components/organisms/PageHero.tsx
  - src/components/organisms/TrustStrip.tsx
  - src/components/organisms/ServicesGrid.tsx
  - src/components/organisms/ProcessSection.tsx
  - src/components/organisms/FinalCta.tsx
  - src/components/organisms/ProjectGallery.tsx
  - src/components/organisms/Testimonials.tsx
  - src/components/templates/HomeTemplate.tsx
---

# Design system

The only source for the look of the interface and for the five levels. The folder tree is in `TREE.md`.

**Visual reference:** the live site at [stefanovpro.netlify.app](https://stefanovpro.netlify.app/) and the token/CSS values from `HackamViGo/StefanovPRO`, branch `chore/hooks-config-hardening` (`src/ui/tokens/*.css`, `src/ui/styles/*.css`). Numbers in this document match that production look: spacing, type, controls, breakpoints, and section layout.

Implementation values live in `src/theme/tokens.css` and Tailwind theme keys. Components must not introduce raw hex, rgb, or ad hoc pixel literals.

The interface meets WCAG 2.2 AA.

## Five levels

Every new part passes from the top down. A lower level does not import a part from a higher one.

### 1. Atoms

The smallest building blocks. They are not split into smaller parts without losing their function.

Button, field, icon, label, color, type, radius, shadow, spacing.

A raw `<button>`, `<input>`, `<textarea>`, and `<select>` are written only here.

### 2. Molecules

Several atoms that work together. A small functional group.

A field with a label and an error. A card with a photo, a title, and a link.

### 3. Organisms

A section or a block of the page. Assembled from molecules and atoms.

Header. Hero. A row of services. A testimonial carousel.

### 4. Templates

The skeleton of the page. Organisms and molecules are arranged. The slots are empty: no live text, no real photo, no price. This is where it shows whether the structure holds.

### 5. Pages

A concrete template with live content: the texts, photos, and prices the user sees. The page does not add a new look. It fills the slots.

## Structure

The full tree, together with Logic and Data, is in `TREE.md`.

Direction inside UI: an atom does not know a molecule, an organism, or a template. A molecule uses only atoms. An organism uses atoms and molecules. A template arranges organisms. The page passes content to a template.

## Value atoms

Components use semantic token names. Primitives appear only where the production site fixes a color outside the theme map (footer, hero scrim copy, primary button text on gold in light mode).

### Color

| Name               | Value     | Role (PRO primitive)                         |
| ------------------ | --------- | -------------------------------------------- |
| `anthracite`       | `#17191C` | Charcoal — dark bg, footer, light-theme text |
| `anthracite-soft`  | `#212529` | Raised surface on dark theme                 |
| `anthracite-muted` | `#4A4F55` | Secondary text on light theme                |
| `warm`             | `#F7F6F3` | Warm white — light bg, dark-theme text       |
| `white`            | `#FFFFFF` | Cards on light theme                         |
| `stone`            | `#8C9296` | Quiet text                                   |
| `stone-line`       | `#E2E0D8` | Border on light theme                        |
| `gold`             | `#C6A36A` | Champagne gold (dark accent)                 |
| `gold-deep`        | `#B89357` | Gold on light surfaces (`gold-light-theme`)  |
| `gold-soft`        | `#D4B57D` | Hero eyebrow, footer accent, italic on photo |
| `gold-bright`      | `#E2C999` | End of dark gold gradient                    |
| `ink-gold`         | `#6D5228` | Gold text on light surfaces                  |
| `line-dark`        | `#2A2E33` | Border on dark theme                         |

Hero copy (both resolved themes, on the photo scrim): foreground `warm`, muted line `#E8E6E1`, eyebrow `gold-soft`.

Footer (always): background `anthracite`, text `warm`, quiet `#C5C9CD`, links `#E3E6E9`, accent `gold-soft`.

### Semantic themes

Light (`data-theme=light`): background `warm`, surface `white`, surface-muted `#F0EEEA`, text `anthracite`, muted `anthracite-muted`, accent `gold-deep`, accent-hover `gold`, accent-text `ink-gold`, borders `stone-line` / `#D4D1C7`, header background `white`, header links muted charcoal.

Dark (`data-theme=dark`): background `anthracite`, surface `anthracite-soft`, surface-muted `#1C1F23`, text `warm`, accent `gold`, accent-hover `gold-soft`, accent-text `gold-soft`, borders `line-dark` / `#3A3F45`, header background `anthracite`.

Primary button on light theme: text `#FFFFFF` on `gradient-gold`. On dark: text `anthracite` on gold gradient.

Theme choice: `light`, `dark`, `system`. Resolved theme is `data-theme` on `<html>` before first paint.

Focus: `2px` ring, `3px` offset, `:focus-visible` only, color `focus` token.

Shadows: card `0 4px 24px` (6% light / 25% dark); card hover `0 18px 45px` (10% / 35%); header `0 1px 0` border color.

Gradients: `gradient-gold` 135° — light `gold-deep` → `gold-soft`; dark `gold` → `gold-bright`. `gradient-gold-text` on hero italic `em`. Hero overlay: left-to-right anthracite scrim — light `0.92 → 0.55 → 0.15`; dark `0.96 → 0.78 → 0.25`.

Under `prefers-reduced-motion`: no transition, no hover lift on buttons or cards.

### Type

| Family           | Variable          | Settings                                             |
| ---------------- | ----------------- | ---------------------------------------------------- |
| Playfair Display | `--font-playfair` | 500, 600, 700; normal and italic; latin and cyrillic |
| Inter            | `--font-inter`    | latin and cyrillic                                   |

`font-serif` = Playfair, then Georgia. `font-sans` = Inter, then system-ui.

**Global:** body `1rem` (16px), weight 400, line-height **1.6**, `font-sans`. All headings (h1–h3, section titles, page hero, feature block): `font-serif`, weight **600**, letter-spacing **-0.02em**, line-height **1.12**.

**Scale (rem / px):**

| Role                    | Size                             | Line height | Notes                                              |
| ----------------------- | -------------------------------- | ----------- | -------------------------------------------------- |
| Body                    | `1rem` / 16px                    | 1.6         | Minimum for inputs (16px)                          |
| Small UI                | `0.875rem` / 14px                | 1.4–1.625   | Nav links, theme menu options                      |
| Button label            | `0.8125rem` / 13px               | —           | Weight 700                                         |
| Card description, steps | `0.8125rem`                      | 1.65        | Service card, process steps                        |
| Trust body              | `0.8rem`                         | 1.6         | Trust strip                                        |
| Trust title             | `0.9rem`                         | —           | `strong` in trust point                            |
| Footer / quiet          | `0.8125rem`                      | 1.75        | Footer copy and nav                                |
| Copyright               | `0.75rem`                        | —           | Footer year                                        |
| Eyebrow                 | `0.6875rem` / 11px               | 1           | Weight 700, uppercase, tracking **0.22em**         |
| Hero chip               | `0.6875rem`                      | 1           | Weight 600, tracking **0.14em**, uppercase         |
| Hero paragraph          | `1.05rem`                        | **1.75**    | Max width **36rem**, muted hero color, text shadow |
| Hero H1                 | `clamp(2.5rem, 6vw, 4.25rem)`    | 1.12        | Max width **14ch**; margin **1rem 0 1.25rem**      |
| Section H2              | `clamp(2rem, 3.5vw, 3.25rem)`    | 1.12        | Section heading block                              |
| Feature / process H2    | `clamp(1.75rem, 3vw, 2.75rem)`   | 1.12        | Dark inverse section                               |
| Inner page H1           | `clamp(1.75rem, 3.2vw, 2.35rem)` | 1.12        | Page hero band                                     |
| Service card H3         | `1.35rem`                        | —           | Serif 600                                          |
| Card index number       | `1.25rem`                        | —           | Playfair, accent-text                              |
| Step counter            | `1.15rem`                        | —           | Playfair in list                                   |
| Brand name              | `1.15rem`                        | —           | Playfair 700, tracking 0.04em                      |
| Brand tagline           | `0.65rem`                        | —           | Uppercase, tracking 0.25em, weight 600             |

Hero italic line: `em` with `gradient-gold-text` (background clip), not flat fill.

### Spacing and layout

**Spacing scale:** 4, 8, 12, 16, 24, 32, 48px (`0.25rem` … `3rem`). Also 20, 40, 64, 80, 96px where production CSS uses them (hero actions, section headings).

| Token / place                | Value                                                      |
| ---------------------------- | ---------------------------------------------------------- |
| Container max                | **1440px**                                                 |
| Container inset              | **`clamp(1.5rem, 4vw, 3rem)`** each side (not fixed 24px)  |
| Header height                | **`6rem`** (96px); body `padding-top` matches fixed header |
| Section vertical             | **`clamp(3.75rem, 6vw, 6rem)`**                            |
| Page hero band               | **`clamp(1.45rem, 3.2vw, 2.2rem)`** block padding          |
| Hero block min-height        | **`clamp(32rem, 85vh, 42rem)`**                            |
| Hero content padding         | **`clamp(4rem, 10vw, 6rem)`** vertical                     |
| Hero actions                 | gap **0.85rem**, **margin-top 2rem**                       |
| Section heading margin below | **2.5rem**                                                 |
| H1 in section heading        | margin **0.75rem 0**                                       |
| Grid gap (services)          | **1rem**                                                   |
| Trust cell padding           | **2rem 1.25rem** (first column flush left)                 |
| Feature grid gap             | **`clamp(2rem, 5vw, 5rem)`**                               |
| CTA panel padding            | **`clamp(1.75rem, 4vw, 3.5rem)`**; inner flex gap **2rem** |
| Footer padding               | **3.5rem 0**; grid gap **2.5rem**                          |
| Radius                       | sm **4**, md **8**, lg **12**, xl **16**, full pill        |
| Borders                      | **1px** default, **2px** strong / focus ring               |

**Breakpoints (production):**

| Width       | Effect                                                                                                                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **≤749px**  | Trust strip, services, feature grid, footer, CTA stack single column; hero side chip hidden                                                                                                        |
| **≤1023px** | Mobile nav panel; brand opens menu; tagline hidden; smaller mark; header bar gap **0.5rem**; **ThemeMenu in panel**, not in top bar; contact CTA in bar with **0.85rem** horizontal button padding |
| **≥1024px** | Desktop nav row; header gap **1.5rem**; nav link gap **`clamp(1rem, 2vw, 2rem)`**                                                                                                                  |
| **≤1100px** | Services grid **2** columns (from 4)                                                                                                                                                               |
| **≥960px**  | Reference “desktop” for 3-column marketing grids where used                                                                                                                                        |

Services grid default: **4** columns; trust strip **3** columns with vertical dividers.

### Controls

| Control                   | Production size                                                    |
| ------------------------- | ------------------------------------------------------------------ |
| Default button (site CTA) | min-height **3rem** (48px), padding **0.8rem 1.5rem**, pill radius |
| Touch / icon target       | min **2.75rem** (44px)                                             |
| Theme menu trigger        | **2.75rem** square, padding **0.45rem**, full radius               |
| Fields (future forms)     | min **16px** type, touch **44×44px**                               |

Hover on buttons and service cards: **translateY(-2px)** or **(-4px)** on cards unless reduced motion.

## Component atoms

**Button.** Pill, **13px** bold, min-height **3rem**, padding **0.8rem 1.5rem**. `primary`: `gradient-gold`; light theme white text. `secondary`: transparent, border ~35% of text; on hero, border ~55% of hero foreground. Hover lift 2px. Link variant uses same visuals.

**IconButton.** Round, min **2.75rem**, `surface-muted`, border `line`.

**Icon.** Single SVG; always paired with visible text or `aria-label` outside.

**Input, Textarea, Select.** Full width, border `line`, radius `md`, surface background, 16px minimum on inputs.

**Eyebrow.** **11px**, weight 700, uppercase, tracking **0.22em**, `accent-text`; on hero `gold-soft`.

**Container.** `min(var(--container-max), calc(100% - clamp(1.5rem, 4vw, 3rem)))`, centered.

**SkipLink.** Off-screen until focus; then top-left with surface, border, radius `md`.

## Molecules

**BrandLockup.** Mark from `src/theme/brand.css`: **2.75rem** grid, padding **0.65rem**, 2×2 tiles, radius `md`, muted surface, gold-tint border, `shadow-subtle` (no shadow in footer). Name **1.15rem** Playfair 700; tagline **0.65rem** uppercase. Below **1024px**: tagline hidden, mark **2.35rem** / padding **0.5rem**, name **1rem** / tracking **0.03em**. Header on small viewports: whole lockup toggles mobile nav.

**NavLink.** **14px**, weight **500**, header link color; hover `accent-text`; current **600** and active foreground, `aria-current="page"`. Mobile panel links **16px**, vertical padding **0.65rem**, bottom border.

**ThemeMenu.** Trigger as above; panel min-width **11rem**, padding **0.35rem**, radius `lg`, `shadow-raised`, **0.5rem** below trigger; options **14px**, row padding **0.55rem 0.65rem**; selected/hover `surface-muted`, weight **600**. Rows: Светла, Тъмна, Системна with icons.

**ServiceCard.** Min height **18rem**, radius `lg`, border `line`, photo **9rem** tall, body padding **1.35rem 1.25rem 1.5rem**, arrow top-right **1.25rem**. Hover: raised shadow, **-4px** lift.

**TrustPoint.** Flex row gap **1rem**; number **1.35rem** serif accent-text; title **0.9rem**; line **0.8rem** muted.

**StepRow.** Matches production `.steps`: counter **01…** Playfair **1.15rem** gold; title **1rem**; detail **0.8125rem** muted on inverse.

**NotePanel.** `muted-note`: padding **1.5rem 1.75rem**, radius `lg`, max **48rem**, line-height **1.8**.

## Organisms

**SiteHeader.** Fixed, **6rem**, `header` background and bottom border + header shadow. Desktop: BrandLockup, inline nav, ThemeMenu, contact button. Mobile: ThemeMenu **inside** nav panel only; contact CTA stays in bar.

Nav hrefs: Начало `/`, Услуги `/services`, Проекти `/projects`, Цени `/prices` (Blueprint route; live site may use `/price-list`), Калкулатор `/calculator`, За нас `/about-us`, Контакти `/contacts`.

**SiteFooter.** Always charcoal. Grid **2fr 1fr 1fr**; nav **2** columns of links; copy **0.75rem**.

**Hero.** Full-bleed image, hero overlay gradient, content column. Eyebrow, H1 (optional `em` gradient), paragraph, two buttons, optional bottom-right chip (solid **rgb(23 25 28 / 0.88)**, border, **blur 10px**, hidden **≤749px**).

**PageHero.** Top band with border-bottom and tinted surface mix; eyebrow + clamp H1 + **0.9375rem** subtitle max **42rem**.

**TrustStrip.** Three TrustPoints on `surface` with bottom border.

**ServicesGrid.** Four cards on wide screens; gap **1rem**; column rules per breakpoints above.

**ProcessSection.** `surface-inverse`, feature grid: copy + image **min-height 14rem** radius `xl`; step list beside.

**FinalCta.** `cta-panel`: surface, border, radius `xl`, card shadow; row layout **≥600px** with two **3rem** buttons.

**ProjectGallery**, **Testimonials**, **PriceCatalog.** Same card language and breakpoints as production site patterns.

## Templates and pages

Structure unchanged: **HomeTemplate** = header, hero, trust, services, process, final CTA, gallery, testimonials, footer. Inner routes use **PageHero** + one content organism.

Home copy matches [stefanovpro.netlify.app](https://stefanovpro.netlify.app/): H1 «Прецизност във всеки детайл.» (italic segment in gradient), lead paragraph about Varna, «Заяви оглед» + «Виж услугите», chip «ОБЛИЦОВКИ · ДЕТАЙЛИ · ДЪЛГОТРАЙНОСТ», trust trio, four services under «Плочките променят пространството.», process «Работим така, че резултатът да говори сам.», final CTA «Имате идея за нова баня?» with calculator + contact buttons.

`/design` — dev-only full home preview; 404 in production.

## Before a new part

Reuse an existing atom or molecule first. New visuals must map to tokens above. If the production site and this document disagree, **production wins** until this file is updated deliberately.
