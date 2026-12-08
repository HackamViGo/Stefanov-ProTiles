# Design tokens

<!-- brief -->

- **Purpose:** source of truth for CSS custom properties: `primitives.css` (raw
  palette) → `themes.css` (semantic, light/dark) → `scale.css` (spacing, text).
- **Key files:** `primitives.css`, `themes.css`, `scale.css`, `index.css`
  (imports the other three).
- **Trap:** site CSS under `../site/` reads semantic tokens only; never hex
  values or `--primitive-*`.
- **Trap:** the long token catalogue below is kept in sync by hand; skip it
  unless you change token semantics.
- **Incident:** jscpd light/dark token clones → shared
  `[data-theme]` block in `themes.css` (kb:8777104c-6668-4d7e-82b1-64068a263919)
- **Tests:** `pnpm run lint:style`; spot-check pages after token edits.

<!-- /brief -->

Source of truth for CSS custom properties. Site styles under `src/ui/CSS/site/`
must read **semantic** (or component) tokens — never `--primitive-*` literals
from components.

## Files

| File             | Role                                                             |
| ---------------- | ---------------------------------------------------------------- |
| `primitives.css` | Tier 1 raw palette + layout/radius/font stacks                   |
| `themes.css`     | Tier 2 semantic tokens for light and dark themes (incl. hero fg) |
| `scale.css`      | Spacing, text scale, calculator `--summary-width`                |
| `index.css`      | Imports `primitives.css`, `scale.css`, and `themes.css`          |

## How to change a colour

1. Find the **semantic** token in the table below (e.g. `--color-accent`).
2. Edit its value in `themes.css` (light and/or dark). Prefer
   `var(--primitive-…)` over a new hex.
3. If you need a new raw swatch, add it in `primitives.css`, then alias from
   `themes.css`.
4. Do **not** put hex or `--primitive-*` in `src/ui/CSS/site/*.css`.
5. Run `pnpm run lint:style` and spot-check the pages listed under consumers.

## Site CSS → UI owners

| Site CSS                                                                  | Primary TS/TSX                                                                                                                                                                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site/base.css`                                                           | `src/app/layout.tsx`, `atoms/Container`, `atoms/SkipLink`, `atoms/Button`, `atoms/NavLink`, `molecules/SectionHeading`, `molecules/InquiryFormFields`, `organisms/... (global)`                             |
| `site/brand.css`                                                          | `molecules/BrandLockup.tsx`                                                                                                                                                                                 |
| `site/header.css`                                                         | `organisms/site/SiteHeader.tsx`, `atoms/NavLink.tsx`                                                                                                                                                        |
| `site/theme-menu.css`                                                     | `molecules/ThemeMenu.tsx`                                                                                                                                                                                   |
| `site/buttons.css`                                                        | `atoms/Button.tsx (+ any Button consumer)`                                                                                                                                                                  |
| `site/hero.css`                                                           | `organisms/home/Hero.tsx`                                                                                                                                                                                   |
| `site/sections.css`                                                       | PageHero, TrustStrip, SectionHeading, ServiceCard, ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid, ContactsPageLayout, ProjectsEmptySection, ProseSection, PriceCatalogBlocks |
| `site/footer.css`                                                         | `organisms/site/SiteFooter.tsx`, BrandLockup (footer)                                                                                                                                                       |
| `price-list/catalog.css`                                                  | `organisms/price-list/PriceListCatalog.tsx`                                                                                                                                                                 |
| `atoms/status-badge.css`                                                  | `atoms/StatusBadge.tsx`                                                                                                                                                                                     |
| `contacts/layout.css`, `contacts/form.css`, `contacts/contact-button.css` | `organisms/contacts/ContactForm.tsx`, ContactFormFields, ContactDetails, `molecules/ContactButton.tsx`                                                                                                      |

## Token catalogue

For each token: where it is **defined**, and which **site CSS** files call
`var(--token)` (plus alias-only refs inside token CSS).

### `--color-accent`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-gold-light-theme)`
- **Used in site CSS:** `brand.css`, `buttons.css`, `hero.css`, `sections.css`
- **UI surfaces:** molecules/BrandLockup.tsx, atoms/Button.tsx (+ any Button
  consumer), organisms/home/Hero.tsx, PageHero, TrustStrip, SectionHeading,
  ServiceCard, ProcessSection…
- **Also:** (alias in themes.css)

### `--color-accent-muted`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#8c6d38`
- **Also:** (alias in themes.css)

### `--color-accent-text`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#6d5228`
- **Used in site CSS:** `brand.css`, `buttons.css`, `header.css`,
  `price-list/catalog.css`,
  `sections.css`, `theme-menu.css`
- **UI surfaces:** molecules/BrandLockup.tsx, atoms/Button.tsx (+ any Button
  consumer), organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx,
  molecules/PriceCatalogSection.tsx, organisms/pricing/PriceCatalogBlocks.tsx,
  PageHero, TrustStrip, SectionHeading, ServiceCard, ProcessSection, CtaBanner…

### `--color-bg`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-warm-white)`
- **Used in site CSS:** `base.css`, `sections.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global), PageHero, TrustStrip,
  SectionHeading, ServiceCard…

### `--color-border`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-border-light)`
- **Used in site CSS:** `base.css`, `footer.css`, `header.css`, `contacts/layout.css`,
  `price-list/catalog.css`, `sections.css`, `theme-menu.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)…

### `--color-border-strong`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#d4d1c7`
- **Also:** (alias in themes.css)

### `--color-danger`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#b42318`
- **Used in site CSS:** `contacts/layout.css`
- **UI surfaces:** organisms/contacts/InquiryForm.tsx, InquiryFormFields,
  ContactDetails

### `--color-field`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--color-surface)`
- **Also:** (alias in themes.css)

### `--color-focus`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-gold-light-theme)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--color-footer-accent`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-gold-light)`
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--color-footer-bg`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal)`
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--color-footer-link`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#e3e6e9`
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--color-footer-text`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-warm-white)`
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--color-footer-text-muted`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#c5c9cd`
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)
- **Also:** (alias in themes.css)

### `--color-header-bg`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-surface-white)`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx

### `--color-header-border`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-border-light)`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx
- **Also:** (alias in themes.css)

### `--color-header-link`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal-muted)`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx

### `--color-header-link-active`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal)`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx

### `--color-hero-eyebrow`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `var(--primitive-gold-light)`
- **Used in site CSS:** `hero.css`
- **UI surfaces:** organisms/home/Hero.tsx

### `--color-hero-fg`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `var(--primitive-warm-white)`
- **Used in site CSS:** `buttons.css`, `hero.css`
- **UI surfaces:** atoms/Button.tsx (+ any Button consumer),
  organisms/home/Hero.tsx

### `--color-hero-fg-muted`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `var(--primitive-stone-light)`
- **Used in site CSS:** `hero.css`
- **UI surfaces:** organisms/home/Hero.tsx

### `--color-selection-bg`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-gold-light-theme)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--color-selection-text`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-surface-white)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--color-surface`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-surface-white)`
- **Used in site CSS:** `base.css`, `contacts/layout.css`, `price-list/catalog.css`,
  `sections.css`, `theme-menu.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)…
- **Also:** (alias in themes.css)

### `--color-surface-inverse`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal)`
- **Used in site CSS:** `sections.css`
- **UI surfaces:** PageHero, TrustStrip, SectionHeading, ServiceCard,
  ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid,
  ContactsPageLayout…

### `--color-surface-muted`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `#f0eeea`
- **Used in site CSS:** `brand.css`, `theme-menu.css`
- **UI surfaces:** molecules/BrandLockup.tsx, molecules/ThemeMenu.tsx

### `--color-text`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal)`
- **Used in site CSS:** `base.css`, `brand.css`, `buttons.css`, `contacts/layout.css`,
  `theme-menu.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global),
  molecules/BrandLockup.tsx, atoms/Button.tsx (+ any Button consumer),
  organisms/contacts/InquiryForm.tsx, InquiryFormFields…

### `--color-text-muted`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-charcoal-muted)`
- **Used in site CSS:** `brand.css`, `contacts/layout.css`, `sections.css`
- **UI surfaces:** molecules/BrandLockup.tsx,
  organisms/contacts/InquiryForm.tsx, InquiryFormFields, ContactDetails,
  PageHero, TrustStrip, SectionHeading, ServiceCard…
- **Also:** (alias in themes.css)

### `--color-text-on-accent`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-surface-white)`
- **Used in site CSS:** `buttons.css`
- **UI surfaces:** atoms/Button.tsx (+ any Button consumer)

### `--color-text-on-inverse`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-warm-white)`
- **Used in site CSS:** `sections.css`
- **UI surfaces:** PageHero, TrustStrip, SectionHeading, ServiceCard,
  ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid,
  ContactsPageLayout…

### `--color-textarea-bg`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--color-field)`
- **Used in site CSS:** `base.css`, `contacts/layout.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global),
  organisms/contacts/InquiryForm.tsx, InquiryFormFields, ContactDetails

### `--color-textarea-border`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--color-accent-muted)`
- **Used in site CSS:** `base.css`, `contacts/layout.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global),
  organisms/contacts/InquiryForm.tsx, InquiryFormFields, ContactDetails

### `--color-textarea-placeholder`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--color-text-muted)`
- **Used in site CSS:** `base.css`, `contacts/layout.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global),
  organisms/contacts/InquiryForm.tsx, InquiryFormFields, ContactDetails

### `--container-max`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `1440px`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--focus-ring-offset`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `3px`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--focus-ring-width`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `2px`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--font-inter`

- **Defined in:** `src/app/layout.tsx` (next/font `variable`)
- **Also:** (alias in primitives.css)
- **Also:** `src/app/layout.tsx (next/font)`

### `--font-playfair`

- **Defined in:** `src/app/layout.tsx` (next/font `variable`)
- **Also:** (alias in primitives.css)
- **Also:** `src/app/layout.tsx (next/font)`

### `--font-sans`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `var(--font-inter), "Inter", system-ui, sans-serif`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--font-serif`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):**
  `var(--font-playfair), "Playfair Display", "Georgia", serif`
- **Used in site CSS:** `base.css`, `brand.css`, `contacts/layout.css`,
  `price-list/catalog.css`,
  `sections.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global),
  molecules/BrandLockup.tsx, organisms/contacts/InquiryForm.tsx,
  InquiryFormFields, ContactDetails…

### `--footer-accent`

- **Defined in:** _(component-scoped or external)_
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--footer-link`

- **Defined in:** _(component-scoped or external)_
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--footer-text`

- **Defined in:** _(component-scoped or external)_
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--footer-text-muted`

- **Defined in:** _(component-scoped or external)_
- **Used in site CSS:** `footer.css`
- **UI surfaces:** organisms/layout/SiteFooter.tsx, BrandLockup (footer)

### `--gradient-gold`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):**
  `linear-gradient( 135deg, var(--primitive-gold-light-theme) 0%, var(-`
- **Used in site CSS:** `buttons.css`
- **UI surfaces:** atoms/Button.tsx (+ any Button consumer)

### `--gradient-gold-text`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):**
  `linear-gradient( 135deg, var(--primitive-gold-light-theme) 0%, var(-`
- **Used in site CSS:** `hero.css`
- **UI surfaces:** organisms/home/Hero.tsx

### `--gradient-hero-overlay`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):**
  `linear-gradient( 90deg, rgb(23 25 28 / 0.92) 0%, rgb(23 25 28 / 0.55`
- **Used in site CSS:** `hero.css`
- **UI surfaces:** organisms/home/Hero.tsx

### `--header-height`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `6rem`
- **Used in site CSS:** `base.css`, `header.css`, `hero.css`, `sections.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)…

### `--primit`

- **Defined in:** _(component-scoped or external)_
- **Also:** (alias in themes.css)

### `--primitive-border-dark`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#2a2e33`
- **Also:** (alias in themes.css)

### `--primitive-border-light`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#e2e0d8`
- **Also:** (alias in themes.css)

### `--primitive-charcoal`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#17191c`
- **Also:** (alias in themes.css)

### `--primitive-charcoal-light`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#212529`
- **Also:** (alias in themes.css)

### `--primitive-charcoal-muted`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#4a4f55`
- **Also:** (alias in themes.css)

### `--primitive-gold-dark`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#c6a36a`
- **Also:** (alias in themes.css)

### `--primitive-gold-gradient-end`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#e2c999`
- **Used in site CSS:** _(none — alias-only or unused)_

### `--primitive-gold-light`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#d4b57d`
- **Also:** (alias in primitives.css), (alias in themes.css)

### `--primitive-gold-light-theme`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#b89357`
- **Also:** (alias in themes.css)

### `--primitive-stone-gray`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#8c9296`
- **Also:** (alias in themes.css)

### `--primitive-stone-light`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#ebe9e4`
- **Also:** (alias in primitives.css)

### `--primitive-surface-white`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#ffffff`
- **Also:** (alias in themes.css)

### `--primitive-warm-white`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `#f7f6f3`
- **Also:** (alias in primitives.css), (alias in themes.css)

### `--radius-full`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `9999px`
- **Used in site CSS:** `buttons.css`, `theme-menu.css`
- **UI surfaces:** atoms/Button.tsx (+ any Button consumer),
  molecules/ThemeMenu.tsx

### `--radius-lg`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `12px`
- **Used in site CSS:** `price-list/catalog.css`, `sections.css`,
  `theme-menu.css`
- **UI surfaces:** molecules/PriceCatalogSection.tsx,
  organisms/pricing/PriceCatalogBlocks.tsx, PageHero, TrustStrip,
  SectionHeading, ServiceCard, ProcessSection, CtaBanner, Panel, ProjectGallery,
  Testimonials, ServicesGrid…

### `--radius-md`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `8px`
- **Used in site CSS:** `base.css`, `brand.css`, `hero.css`, `contacts/layout.css`,
  `theme-menu.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global), molecules/BrandLockup.tsx

### `--radius-sm`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `4px`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--radius-xl`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `16px`
- **Used in site CSS:** `sections.css`
- **UI surfaces:** PageHero, TrustStrip, SectionHeading, ServiceCard,
  ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid,
  ContactsPageLayout…

### `--scrollbar-thumb`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--color-border-strong)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--scrollbar-thumb-hover`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-gold-light-theme)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--scrollbar-track`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `var(--primitive-warm-white)`
- **Used in site CSS:** `base.css`
- **UI surfaces:** src/app/layout.tsx, atoms/Container, atoms/SkipLink,
  atoms/Button, atoms/NavLink, molecules/SectionHeading,
  molecules/InquiryFormFields, organisms/... (global)

### `--section-padding-y`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `clamp(3.75rem, 6vw, 6rem)`
- **Used in site CSS:** `sections.css`
- **UI surfaces:** PageHero, TrustStrip, SectionHeading, ServiceCard,
  ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid,
  ContactsPageLayout…

### `--shadow-card`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `0 4px 24px rgb(23 25 28 / 0.06)`
- **Used in site CSS:** `brand.css`, `sections.css`
- **UI surfaces:** molecules/BrandLockup.tsx, PageHero, TrustStrip,
  SectionHeading, ServiceCard, ProcessSection, CtaBanner, Panel, ProjectGallery,
  Testimonials, ServicesGrid…

### `--shadow-card-hover`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `0 18px 45px rgb(23 25 28 / 0.1)`
- **Used in site CSS:** `sections.css`, `theme-menu.css`
- **UI surfaces:** PageHero, TrustStrip, SectionHeading, ServiceCard,
  ProcessSection, CtaBanner, Panel, ProjectGallery, Testimonials, ServicesGrid,
  ContactsPageLayout…

### `--shadow-header`

- **Defined in:** `src/ui/CSS/tokens/themes.css`
- **Value (sample):** `0 1px 0 var(--color-header-border)`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx

### `--transition-base`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `200ms ease`
- **Used in site CSS:** `buttons.css`, `sections.css`
- **UI surfaces:** atoms/Button.tsx (+ any Button consumer), PageHero,
  TrustStrip, SectionHeading, ServiceCard, ProcessSection, CtaBanner, Panel,
  ProjectGallery, Testimonials, ServicesGrid…

### `--transition-fast`

- **Defined in:** `src/ui/CSS/tokens/primitives.css`
- **Value (sample):** `150ms ease`
- **Used in site CSS:** `header.css`
- **UI surfaces:** organisms/layout/SiteHeader.tsx, atoms/NavLink.tsx
