# Design tokens — TypeScript / TSX consumers

Inventory of CSS custom properties from `src/theme/tokens/` (plus footer-scoped tokens and next/font variables).

## How to read this

- **Consumers are `.ts` / `.tsx` only** (not CSS files).
- Almost all tokens are used **indirectly**: a component emits a global `className`, and `src/theme/site/*.css` references `var(--token)`.
- **Direct TS usage:** only `--font-inter` and `--font-playfair` in `src/app/layout.tsx` via next/font `variable`.
- Tokens marked *(none)* are defined but not referenced from site CSS (aliases inside themes/primitives, or currently unused scale values).

## Summary

| Metric | Count |
|--------|------:|
| Unique token names | 117 |
| With TS/TSX consumers | 67 |
| No TS/TSX consumer | 50 |

## CSS file → primary TS/TSX owners

| Site CSS | TS/TSX owners |
|----------|---------------|
| `src/theme/site/base.css` | `src/app/layout.tsx`, `src/components/atoms/Container.tsx`, `src/components/atoms/SkipLink.tsx`, `src/components/molecules/InquiryFormFields.tsx`, `src/components/organisms/contacts/InquiryForm.tsx`, `src/components/atoms/Button.tsx`, `src/components/atoms/NavLink.tsx`, `src/components/molecules/SectionHeading.tsx`, `src/components/organisms/shared/PageHero.tsx`, `src/components/organisms/home/ProcessSection.tsx`, `src/components/organisms/shared/CtaBanner.tsx` |
| `src/theme/site/brand.css` | `src/components/molecules/BrandLockup.tsx` |
| `src/theme/site/header.css` | `src/components/organisms/layout/SiteHeader.tsx`, `src/components/atoms/NavLink.tsx` |
| `src/theme/site/theme-menu.css` | `src/components/molecules/ThemeMenu.tsx` |
| `src/theme/site/buttons.css` | `src/components/atoms/Button.tsx` |
| `src/theme/site/hero.css` | `src/components/organisms/home/Hero.tsx` |
| `src/theme/site/sections.css` | `src/components/organisms/shared/PageHero.tsx`, `src/components/organisms/home/TrustStrip.tsx`, `src/components/molecules/SectionHeading.tsx`, `src/components/molecules/ServiceCard.tsx`, `src/components/organisms/home/ProcessSection.tsx`, `src/components/organisms/shared/CtaBanner.tsx`, `src/components/atoms/Panel.tsx`, `src/components/organisms/home/ProjectGallery.tsx`, `src/components/organisms/home/Testimonials.tsx`, `src/components/organisms/services/ServicesGrid.tsx`, `src/components/organisms/calculator/CalculatorWorkspace.tsx`, `src/components/organisms/contacts/ContactsPageLayout.tsx`, `src/components/organisms/pricing/PriceListSiliconePanel.tsx`, `src/components/organisms/projects/ProjectsEmptySection.tsx`, `src/components/organisms/shared/ProseSection.tsx`, `src/components/organisms/pricing/PriceCatalogBlocks.tsx` |
| `src/theme/site/footer.css` | `src/components/organisms/layout/SiteFooter.tsx`, `src/components/molecules/BrandLockup.tsx` |
| `src/theme/site/pricing.css` | `src/components/molecules/PriceCatalogSection.tsx`, `src/components/organisms/pricing/PriceCatalogBlocks.tsx` |
| `src/theme/site/inquiry.css` | `src/components/organisms/contacts/InquiryForm.tsx`, `src/components/molecules/InquiryFormFields.tsx`, `src/components/molecules/ContactDetails.tsx` |
| `src/theme/site/calculator.css` | `src/components/organisms/calculator/CalculatorWorkspace.tsx`, `src/components/molecules/calculator/CalculatorChoiceList.tsx`, `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`, `src/components/molecules/calculator/BathroomSummaryStep.tsx` |

## Full token list

### `--border-width`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--border-width-strong`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--card-min`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--color-accent`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-accent-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--color-accent-muted`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--color-accent-text`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/PriceCatalogSection.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-bg`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-border`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/PriceCatalogSection.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-border-strong`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--color-control-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--color-control-selected`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--color-control-selected-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--color-danger`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`

### `--color-field`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--color-focus`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-header-bg`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--color-header-border`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--color-header-link`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--color-header-link-active`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--color-hero-eyebrow`

- **Category:** semantic (shared)
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/organisms/home/Hero.tsx`

### `--color-hero-fg`

- **Category:** semantic (shared)
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`

### `--color-hero-fg-muted`

- **Category:** semantic (shared)
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/organisms/home/Hero.tsx`

### `--color-selection-bg`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-selection-text`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-surface`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/PriceCatalogSection.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-surface-inverse`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-surface-muted`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--color-text`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-text-muted`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-text-on-accent`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`

### `--color-text-on-inverse`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--color-text-subtle`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--color-textarea-bg`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-textarea-border`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--color-textarea-placeholder`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--container-max`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--control-h-lg`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--control-h-md`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--control-h-sm`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--duration-base`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--duration-expand`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--duration-fast`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--ease-ui`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--focus-ring-offset`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--focus-ring-width`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--font-inter`

- **Category:** font (next/font)
- **Defined in:** `src/app/layout.tsx (next/font)`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`

### `--font-playfair`

- **Category:** font (next/font)
- **Defined in:** `src/app/layout.tsx (next/font)`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`

### `--font-sans`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--font-serif`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/PriceCatalogSection.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--footer-accent`

- **Category:** component-scoped
- **Defined in:** `src/theme/site/footer.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--footer-link`

- **Category:** component-scoped
- **Defined in:** `src/theme/site/footer.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--footer-text`

- **Category:** component-scoped
- **Defined in:** `src/theme/site/footer.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--footer-text-muted`

- **Category:** component-scoped
- **Defined in:** `src/theme/site/footer.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--gradient-gold`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`

### `--gradient-gold-text`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/organisms/home/Hero.tsx`

### `--gradient-hero-overlay`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/organisms/home/Hero.tsx`

### `--gradient-hero-scrim`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--grid-gap`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--header-height`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--icon-md`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--icon-sm`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--leading-normal`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--leading-snug`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--leading-tight`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--opacity-disabled`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-border-dark`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-border-light`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-charcoal`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--primitive-charcoal-light`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-charcoal-muted`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-gold-dark`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-gold-gradient-end`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-gold-light`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--primitive-gold-light-theme`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-stone-gray`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-stone-light`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-surface-white`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):** *(none)*

### `--primitive-warm-white`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`

### `--radius-full`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`

### `--radius-lg`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/PriceCatalogSection.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--radius-md`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/ContactDetails.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--radius-sm`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--radius-xl`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--scrollbar-thumb`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--scrollbar-thumb-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--scrollbar-track`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/app/layout.tsx`
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Container.tsx`
  - `src/components/atoms/NavLink.tsx`
  - `src/components/atoms/SkipLink.tsx`
  - `src/components/molecules/InquiryFormFields.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`

### `--section-padding-y`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--shadow-card`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/BrandLockup.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteFooter.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--shadow-card-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/ThemeMenu.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--shadow-control-hover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--shadow-control-selected`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--shadow-header`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--shadow-popover`

- **Category:** semantic (theme)
- **Defined in:** `src/theme/tokens/themes.css`
- **Used by (TS/TSX):** *(none)*

### `--space-1`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--space-2`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--space-3`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--space-4`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--space-5`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--space-6`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--space-7`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--text-2xl`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--text-lg`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--text-md`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--text-sm`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):**
  - `src/components/molecules/calculator/BathroomCalculatorSteps.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/molecules/calculator/CalculatorChoiceList.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`

### `--text-xl`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--text-xs`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--touch-min`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--tracking-caps`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--transition-base`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/Button.tsx`
  - `src/components/atoms/Panel.tsx`
  - `src/components/molecules/SectionHeading.tsx`
  - `src/components/molecules/ServiceCard.tsx`
  - `src/components/molecules/calculator/BathroomSummaryStep.tsx`
  - `src/components/organisms/calculator/CalculatorWorkspace.tsx`
  - `src/components/organisms/contacts/ContactsPageLayout.tsx`
  - `src/components/organisms/contacts/InquiryForm.tsx`
  - `src/components/organisms/home/Hero.tsx`
  - `src/components/organisms/home/ProcessSection.tsx`
  - `src/components/organisms/home/ProjectGallery.tsx`
  - `src/components/organisms/home/Testimonials.tsx`
  - `src/components/organisms/home/TrustStrip.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`
  - `src/components/organisms/pricing/PriceCatalogBlocks.tsx`
  - `src/components/organisms/pricing/PriceListSiliconePanel.tsx`
  - `src/components/organisms/projects/ProjectsEmptySection.tsx`
  - `src/components/organisms/services/ServicesGrid.tsx`
  - `src/components/organisms/shared/CtaBanner.tsx`
  - `src/components/organisms/shared/PageHero.tsx`
  - `src/components/organisms/shared/ProseSection.tsx`

### `--transition-fast`

- **Category:** primitive
- **Defined in:** `src/theme/tokens/primitives.css`
- **Used by (TS/TSX):**
  - `src/components/atoms/NavLink.tsx`
  - `src/components/organisms/layout/SiteHeader.tsx`

### `--weight-bold`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--weight-medium`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--weight-semibold`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--z-dropdown`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--z-modal`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

### `--z-sticky`

- **Category:** scale
- **Defined in:** `src/theme/tokens/scale.css`
- **Used by (TS/TSX):** *(none)*

