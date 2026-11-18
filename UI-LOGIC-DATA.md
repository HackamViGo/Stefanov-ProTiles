---
kind: standard
id: ui-logic-data
title: "UI, Logic, and Data — how the split is understood"
status: active
created: 2026-11-03
updated: 2026-11-15
owner: human
related:
  - ARCHITECTURE.md
  - DESIGN-SYSTEM.md
  - TREE.md
  - docs/standards/error-handling.md
  - docs/standards/secrets.md
  - docs/standards/tsdoc.md
  - docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - docs/decisions/ADR-0003-src-layer-architecture.md
  - docs/reference/calculator-contact-channels.md
  - project.config.json
  - .dependency-cruiser.cjs
  - src/app/home/page.tsx
  - src/app/services/page.tsx
  - src/app/projects/page.tsx
  - src/app/about-us/page.tsx
  - src/app/privacy-policy/page.tsx
  - src/app/price-list/page.tsx
  - src/app/contacts/page.tsx
  - src/app/calculator/page.tsx
  - src/app/api/inquiry/route.ts
  - src/logic/home/loadHomePage.ts
  - src/logic/services/loadServicesPage.ts
  - src/logic/projects/loadProjectsPage.ts
  - src/logic/about-us/loadAboutUsPage.ts
  - src/logic/privacy-policy/loadPrivacyPolicyPage.ts
  - src/logic/contacts/loadContactsPage.ts
  - src/logic/price-list/loadPriceListPage.ts
  - src/logic/contacts/processInquiry.ts
  - src/logic/contacts/inquiryTypes.ts
  - src/logic/contacts/readPublicContact.ts
  - src/logic/shared/formatCatalogLaborPrice.ts
  - src/contracts/calculator/flow.ts
  - src/contracts/calculator/answers.ts
  - src/contracts/calculator/viewModels.ts
  - src/contracts/calculator/estimateFlow.ts
  - src/contracts/calculator/catalog.ts
  - src/contracts/calculator/estimateFlowNavigation.ts
  - src/contracts/calculator/estimateFlowMaterialize.ts
  - src/contracts/calculator/estimateFlowCollect.ts
  - src/contracts/calculator/mapEstimateViewModel.ts
  - src/contracts/calculator/calculatorHandoff.ts
  - src/contracts/contacts/inquiryFormLabels.ts
  - src/logic/calculator/loadCalculatorPage.ts
  - src/logic/calculator/buildFlowViewModel.ts
  - src/logic/calculator/parseFlow.ts
  - src/logic/calculator/loadInquiryCalculatorAppend.ts
  - src/logic/shared/listPublicCatalogBySection.ts
  - src/logic/shared/loadPricingCatalog.ts
  - src/logic/shared/pricingTypes.ts
  - src/logic/home/assembleHomePageViewModel.ts
  - src/logic/site/mapCatalogItems.ts
  - src/logic/home/parseHomeData.ts
  - src/logic/shared/parsePagesData.ts
  - src/logic/shared/readContentJson.ts
  - src/ui/components/organisms/services/ServicesGrid.tsx
  - src/ui/components/templates/services/ServicesPageTemplate.tsx
  - src/ui/components/templates/projects/ProjectsPageTemplate.tsx
  - src/ui/components/templates/about-us/AboutUsPageTemplate.tsx
  - src/ui/components/templates/privacy-policy/PrivacyPolicyPageTemplate.tsx
  - src/ui/components/templates/price-list/PriceListPageTemplate.tsx
  - src/ui/components/templates/contacts/ContactsPageTemplate.tsx
  - src/ui/components/organisms/price-list/PriceCatalogBlocks.tsx
  - src/ui/components/organisms/contacts/InquiryForm.tsx
  - content/home/home-hero.json
  - content/site/navigation.json
  - content/site/page-hero.json
  - content/about-us/about-us.json
  - content/privacy-policy/privacy-policy.json
  - content/price-list/pricing-page.json
  - content/contacts/contacts.json
  - content/site/list-of-prices.json
---

## UI, Logic, and Data

How the split is understood. Screen appearance is in `DESIGN-SYSTEM.md`. Folders
are in `TREE.md`. Src layout:
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md).

## The four columns

| Column    | What it holds                        | Where it lives                                                   |
| --------- | ------------------------------------ | ---------------------------------------------------------------- |
| Data      | Texts, photos, prices, questions     | `content/` (nine folders per ADR-0002)                           |
| Logic     | Rules and actions                    | `src/logic/` (`site/`, `shared/`, `<slug>/` — see ADR-0003)      |
| Contracts | Types UI may import without Logic    | `src/contracts/`                                                 |
| UI        | What is visible and how it assembles | `src/ui/CSS/`, `src/ui/components/`, `src/ui/hooks/`, `src/app/` |

The five levels (atom, molecule, organism, template, page) exist only inside UI.

## Why Data is separate

Services, projects, prices, and page copy change without touching a button, a
card, or the header. That is why they are files under `content/{slug}/` and
`content/site/`, for example service cards, project gallery, and the pricing
catalog.

The price-list page reads the catalog through Logic (`src/logic/shared/` and
`src/logic/price-list/`). Totals and validation are not written inside a
component.

## Why Logic is not a screen level

Inquiry handling (`src/logic/contacts/`) checks the fields and sends the
inquiry. Personal data and mail access live there. They do not enter an atom or
a card.

The contacts form stays UI; submission rules live in Logic and the
`/api/inquiry` route is only a thin door.

`src/app/api/inquiry/route.ts` holds **HTTP boundary** checks (Content-Type,
body size, JSON parse). **Domain validation** and sending live in
`src/logic/contacts/`.

## Direction

The page is the seam. It calls Logic (which reads Data) and fills the template.

Logic reads Data and does not paint a screen.

An atom, molecule, organism, and template do not read Data and do not call
Logic. The button does not know the price. The card does not send email.

UI imports **`src/contracts/`** only, not Logic.

## Calculator route and inquiry hand-off

- **Data:** branch flows and calculator page copy under `content/calculator/`
  (see `project.config.json`).
- **Contracts:** `src/contracts/calculator/` hold flow shapes, pure
  `estimateFlow`, and view-model types; UI imports contracts only, not Logic.
- **Logic:** `src/logic/calculator/` parses flow JSON, builds view models, and
  loads the page; `loadBranchEstimateContext` shares catalog/flow load between
  `recomputeEstimate` and `loadContactsHandoff`; inquiry append copy lives in
  loader modules on the contacts/calculator slug tree.
- **Inquiry:** `calculatorHandoff` parses query params on `/contacts`; Logic
  recomputes estimates server-side on POST and appends trusted lines to the
  message. The same params are read in `loadContactsPage` →
  `loadContactsHandoff` so the inquiry page shows a server-trusted offer summary
  (`InquiryOfferSummary`, `loadBranchEstimateContext`) beside the form; invalid
  params fall back to the plain form.
- **Offer line labels:** `priceLabelBg` shows the **line total** only (no per-unit
  suffix on quantity-priced rows). When the catalog row has a unit price,
  `noteBg` shows `quantity × unit price` (e.g. `15 m² × 16 € / m²`) using
  `quantityTimesSeparator` from `content/site/pricing-display-labels.json`.
- **TSDoc:** calculator logic and contract files use `@see` to this document;
  related paths in frontmatter must stay reciprocal (`docs/standards/tsdoc.md`).
- **Final screen layout:** `src/ui/hooks/site/useMediaQuery.ts` drives
  `(min-width: 1024px)` for static line groups on desktop vs collapsed
  accordions on mobile; `calculatorFinalOfferPanel.tsx` wires `OfferPanel`
  `groupLayout` / `accordionOpen`. Copy `finalLayout` in
  `content/calculator/calculator-page.json`.

## Loader index (`src/logic/`)

| Area             | Modules                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketing routes | `src/logic/<slug>/load*Page.ts`, `src/logic/home/parseHomeData.ts`, `src/logic/shared/parsePagesData.ts`, `src/logic/home/assembleHomePageViewModel.ts`, `src/logic/site/mapCatalogItems.ts` |
| Pricing          | `src/logic/price-list/loadPriceListPage.ts`, `src/logic/shared/loadPricingCatalog.ts`, `src/logic/shared/listPublicCatalogBySection.ts`, `src/logic/shared/formatCatalogLaborPrice.ts`       |
| Inquiry          | `src/logic/contacts/processInquiry.ts`, `src/logic/contacts/readPublicContact.ts`, `src/logic/calculator/loadInquiryCalculatorAppend.ts`                                                     |
| Calculator       | `src/logic/calculator/loadCalculatorPage.ts`, `buildFlowViewModel.ts`, `parseFlow.ts`                                                                                                        |
| Shared IO        | `src/logic/shared/readContentJson.ts`                                                                                                                                                        |
| Sitewide chrome  | `src/logic/site/loadSiteChrome.ts`, `loadSiteMeta.ts`, chrome parsers                                                                                                                        |
