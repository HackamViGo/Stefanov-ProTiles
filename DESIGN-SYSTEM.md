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
---

# Design system

The only source for the look of the interface and for the five levels. The folder tree is in `TREE.md`.

A new screen. Code is not copied from the previous project. The interface meets WCAG 2.2 AA.

## Not yet recorded

The next work. These are notes, not decisions.

1. **ThemeMenu.** It is in molecules for now. It is not approved to stay there. The question was: how is it a molecule if it changes the color of the whole site. The answer waiting for approval: the menu does not paint the pages. It stores `light`, `dark`, or `system`. The colors change through the tokens.
2. **Where the color and type file lives.** In this document, for now, it is `src/theme/tokens.css` plus `tailwind.config.ts`. It is not approved whether it stays one file or is split. It is also not approved which class name is the only one, so that `bg-anthracite`, `bg-surface`, `shadow-subtle`, and `shadow-card` are not confused.
3. **The brand.** It is not approved whether the mark and the words beside it are two atoms or one molecule. The look (tiles, "STEFANOV", "ProTiles Varna") stands below as one molecule until something else is said.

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

A component has no hex, rgb, or a value in square brackets. The number lives in `src/theme/tokens.css`.

## Value atoms

Components use the semantic names. A primitive is used only where it is stated explicitly below (footer, text on a photo, text on a gold button in the light theme).

### Color

| Name               | Value     | Role                                              |
| ------------------ | --------- | ------------------------------------------------- |
| `anthracite`       | `#17191C` | Deep background, dark footer, text on light theme |
| `anthracite-soft`  | `#212529` | Raised surface on the dark theme                  |
| `anthracite-muted` | `#4A4F55` | Secondary text on the light theme                 |
| `warm`             | `#F7F6F3` | Light-theme background, text on dark              |
| `white`            | `#FFFFFF` | Cards on the light theme                          |
| `stone`            | `#8C9296` | Quiet text                                        |
| `stone-line`       | `#E2E0D8` | Border on the light theme                         |
| `gold`             | `#C6A36A` | Champagne gold                                    |
| `gold-deep`        | `#B89357` | Gold on a light background                        |
| `gold-soft`        | `#D4B57D` | Gold for text on a photo and on dark              |
| `gold-bright`      | `#E2C999` | End of the gold gradient                          |
| `ink-gold`         | `#6D5228` | Gold text on a light surface                      |
| `line-dark`        | `#2A2E33` | Border on the dark theme                          |

### Semantic names

Light theme (`data-theme=light`):

| Token                | Points at          |
| -------------------- | ------------------ |
| `background`         | `warm`             |
| `surface`            | `white`            |
| `surface-muted`      | `#F0EEEA`          |
| `surface-inverse`    | `anthracite`       |
| `foreground`         | `anthracite`       |
| `foreground-muted`   | `anthracite-muted` |
| `foreground-subtle`  | `stone`            |
| `foreground-inverse` | `warm`             |
| `on-accent`          | `white`            |
| `accent`             | `gold-deep`        |
| `accent-hover`       | `gold`             |
| `accent-text`        | `ink-gold`         |
| `line`               | `stone-line`       |
| `line-strong`        | `#D4D1C7`          |
| `focus`              | `gold-deep`        |
| `danger`             | `#B42318`          |

Dark theme (`data-theme=dark`):

| Token                | Points at         |
| -------------------- | ----------------- |
| `background`         | `anthracite`      |
| `surface`            | `anthracite-soft` |
| `surface-muted`      | `#1C1F23`         |
| `surface-inverse`    | `warm`            |
| `foreground`         | `warm`            |
| `foreground-muted`   | `stone`           |
| `foreground-subtle`  | `#6D7378`         |
| `foreground-inverse` | `anthracite`      |
| `on-accent`          | `anthracite`      |
| `accent`             | `gold`            |
| `accent-hover`       | `gold-soft`       |
| `accent-text`        | `gold-soft`       |
| `line`               | `line-dark`       |
| `line-strong`        | `#3A3F45`         |
| `focus`              | `gold-soft`       |
| `danger`             | `#F0A8A0`         |

Always the same:

| Place                       | Value                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| Text on the hero            | `warm`, secondary line `#E8E6E1`, label `gold-soft`                                            |
| Footer                      | background `anthracite`, text `warm`, quiet text `#C5C9CD`, link `#E3E6E9`, accent `gold-soft` |
| Primary button, light theme | the text on the gold is `white`                                                                |

Choice: `light`, `dark`, `system`. The resolved theme is `data-theme` on the document before the first paint. A component does not ask which theme is on.

Focus: a 2px ring in `focus`, offset by 3px, only on `:focus-visible`. On the light theme the ring is `gold-deep`.

### Type

| Family           | Variable          | Settings                                             |
| ---------------- | ----------------- | ---------------------------------------------------- |
| Playfair Display | `--font-playfair` | 500, 600, 700; normal and italic; latin and cyrillic |
| Inter            | `--font-inter`    | latin and cyrillic                                   |

`font-serif` = Playfair, then Georgia. `font-sans` = Inter, then system-ui.

Headings: `font-serif`, weight 600, `letter-spacing: -0.02em`, `line-height: 1.12`. Body: `font-sans`, 16px, weight 400, `line-height: 1.6`.

| Place                 | Size                                                              |
| --------------------- | ----------------------------------------------------------------- |
| Hero H1               | `clamp(2.5rem, 6vw, 4.25rem)`                                     |
| Section H2            | `clamp(2rem, 3.5vw, 3.25rem)`                                     |
| Inner page H1         | `clamp(1.75rem, 3.2vw, 2.35rem)`                                  |
| Card H3               | `1.35rem`                                                         |
| Label above a heading | 11px, weight 700, uppercase, tracking 0.22em, color `accent-text` |

### Other values

Spacing: `1` = 4px, then 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.

| Token           | Value                                             |
| --------------- | ------------------------------------------------- |
| `container`     | max 1440px; side inset `clamp(1.5rem, 4vw, 3rem)` |
| `header`        | `6rem`                                            |
| `section-y`     | `clamp(3.75rem, 6vw, 6rem)`                       |
| `radius-sm`     | 4px                                               |
| `radius-md`     | 8px                                               |
| `radius-lg`     | 12px                                              |
| `radius-xl`     | 16px                                              |
| `radius-full`   | 9999px                                            |
| `shadow-subtle` | `0 4px 24px`, 6% light / 25% dark                 |
| `shadow-raised` | `0 18px 45px`, 10% light / 35% dark               |
| `fast` / `base` | 150ms ease / 200ms ease                           |

`gradient-gold`: light `gold-deep` → `gold-soft`; dark `gold` → `gold-bright`; 135°. `gradient-hero`: a veil from left to right, anthracite 0.92 → 0.55 → 0.15 on light; 0.96 → 0.78 → 0.25 on dark.

Under `prefers-reduced-motion` there is no transition and no lift.

## Component atoms

**Button.** A pill, minimum height 3rem, padding 0.8rem 1.5rem, 13px, weight 700. Hover: 2px up. `primary`: background `gradient-gold`, white text on the light theme. `secondary`: transparent, border about 35% of the text color. `secondary` with `tone="on-photo"`: border and text match the text on the photo. If it has `href`, the same atom is a link.

**IconButton.** Round, at least 2.75rem, background `surface-muted`, border `line`.

**Icon.** One SVG shape. It has no meaning of its own without a label outside it.

**Input, Textarea, Select.** Width 100%, padding 0.65rem 0.75rem, border `line`, radius `md`, background `surface`, the body typeface.

**Checkbox.** A square. The label is a separate atom.

**Label.** Text for a control.

**FieldError.** 0.9rem, color `danger`.

**Eyebrow.** The label above a heading. `tone="on-photo"` makes it `gold-soft`.

**Badge.** A small plaque, radius `full`, text `accent-text`. The text comes from outside.

**Container.** Only the `container` width.

**SkipLink.** Hidden, on focus at the top left, leads to `#main`.

## Molecules

**BrandLockup.** Mark and words together, until item 3 above is decided. The mark is `src/theme/brand.css`. Mark 2.75rem, a 2×2 grid, radius `md`, background `surface-muted`, a thin gold border, `shadow-subtle`. Tiles: gold, quiet, quiet, gold. Name `STEFANOV`, 1.15rem, weight 700, tracking 0.04em. Under it `ProTiles Varna`, about 10px, weight 600, tracking 0.25em, uppercase, `accent-text`. Below 1024px the second line is hidden, the mark is 2.35rem, the name is 1rem. No shadow in the footer. On a phone, in the header, the whole molecule is the button that opens the menu.

**NavLink.** 14px, weight 500. Hover: `accent-text`. Current page: weight 600, `aria-current="page"`.

**ThemeMenu.** An IconButton and a panel with three rows: Светла, Тъмна, Системна. Panel: background `surface`, radius `lg`, `shadow-raised`. The level is not approved (see above).

**FormField.** Label, one control, an optional hint, FieldError.

**ServiceCard.** A link. Background `surface`, border `line`, radius `lg`, minimum 18rem. Photo 9rem. Number, title, short description, arrow ↗. Hover: `shadow-raised`, 4px up.

**TrustPoint.** Number, title, one line.

**StepRow.** Number `01`…, title, a quiet line.

**ChoiceCard.** A button-card, radius `md`. The selected one uses `accent-soft` and `line-accent`. Where it belongs is decided with the calculator and the form.

**TestimonialCard.** Surface, border, radius `lg`, no photo. For now the content is a placeholder.

**NotePanel.** Border, radius `lg`, quiet text, maximum 48rem.

**PriceRow.** Code, name, price on the right.

## Organisms

**SiteHeader.** Fixed, height `header`, above the content. BrandLockup, navigation, ThemeMenu, a button to `/contacts`. Below 1024px the navigation and ThemeMenu are in a panel under the bar. The brand opens the panel. Escape, a click outside, and choosing a page close it.

Links: Начало `/`, Услуги `/services`, Проекти `/projects`, Цени `/price-list`, Калкулатор `/calculator`, За нас `/about-us`, Контакти `/contacts`.

**SiteFooter.** Always anthracite. Three columns: brand and one sentence, navigation, year. Below 750px, one column.

**Hero.** A photo of the whole block, `gradient-hero`, minimum `clamp(32rem, 85vh, 42rem)`. Slots: label, H1, paragraph, two buttons. The italic in the H1 is solid `gold-soft`. A solid chip at the bottom right, no blur. Below 750px the chip is hidden.

**PageHero.** A short block with a bottom border. Slots: label, H1, one sentence.

**TrustStrip.** Three TrustPoint in a row. Below 750px, one column.

**ServicesGrid.** ServiceCard. Gap 1rem. Columns: 1 below 750px, 2 up to 1100px, 3 from there up.

**ProcessSection.** Background `surface-inverse`. Two columns: text and photo, StepRow beside them. Below 750px, one column.

**FinalCta.** A panel `surface`, radius `xl`, `shadow-subtle`. Slots: label, H2, paragraph, two buttons. Below 750px the buttons sit below.

**ProjectGallery.** A masonry of cards in the language of ServiceCard. 1 / 2 / 3 columns at the same breakpoints. An empty list is a NotePanel.

**Testimonials.** A carousel of TestimonialCard. Placeholder slides stay visible in production.

**PriceCatalog.** A group title and PriceRow rows.

## Templates

Empty slots. No live text.

**HomeTemplate.** Hero, TrustStrip, ServicesGrid, ProcessSection, FinalCta, ProjectGallery, Testimonials.

**InnerTemplate.** PageHero and one section. The slot accepts ServicesGrid, PriceCatalog, ProjectGallery, Testimonials, or NotePanel.

**ContactTemplate.** PageHero and NotePanel, until the form is described.

**CalculatorTemplate.** PageHero and NotePanel, until the calculator is described.

## Pages

Live content. It stays here, not in the template. The quoted lines are the words on the page.

| Page              | Template           | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | HomeTemplate       | Label "STEFANOV PROTILES · ВАРНА". Title "Прецизност във всеки детайл." The italic is solid gold. A short line about Varna. "Заяви оглед" to `/contacts`. "Разгледай проектите" to `/projects`. Chip "ОБЛИЦОВКИ · ДЕТАЙЛИ · ДЪЛГОТРАЙНОСТ". Then trust, six services, four steps. FinalCta: label "ВАШИЯТ СЛЕДВАЩ ПРОЕКТ", title "Имате идея за нова баня?", text "Разкажете ни за помещението и задачата. Ще уточним необходимите стъпки.", "Отвори калкулатора ↗" to `/calculator`, "Свържете се с нас ↗" to `/contacts`. Then a project preview and a carousel of placeholder testimonials |
| `/services`       | InnerTemplate      | Title "Услуги" and ServicesGrid                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `/projects`       | InnerTemplate      | Title "Реализирани проекти" and ProjectGallery                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `/price-list`     | InnerTemplate      | Title "Цени и оферти", a note, and PriceCatalog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `/calculator`     | CalculatorTemplate | Title "Калкулатор за труд" and a note. The calculator is built last                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `/about-us`       | InnerTemplate      | A title and prose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/contacts`       | ContactTemplate    | Title "Заявете оглед" and a note. The form is built last                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `/privacy-policy` | InnerTemplate      | A title and prose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Widths

| Width        | Behavior                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------- |
| below 750px  | trust, services, process, the final panel, and the footer are one column; the hero chip is hidden |
| below 1024px | the menu is a panel                                                                               |
| from 1024px  | the menu is in the bar                                                                            |
| from 1100px  | services and the gallery are three columns                                                        |

## Before a new part

Does it already exist. If yes, it is used. If it is the same element in another skin, a new `variant`. If it cannot be split further, an atom. If it is a group of atoms, a molecule. If it is a section, an organism. If it is an arrangement without live text, a template. Live text goes on the page.
