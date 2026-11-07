---
kind: standard
id: ui-logic-data
title: "UI, Logic, and Data — how the split is understood"
status: draft
created: 2026-11-03
updated: 2026-11-04
owner: human
related:
  - ARCHITECTURE.md
  - DESIGN-SYSTEM.md
  - TREE.md
  - docs/standards/error-handling.md
  - docs/standards/secrets.md
  - docs/superpowers/plans/2026-11-04-remaining-marketing-routes.md
  - project.config.json
  - .dependency-cruiser.cjs
  - src/app/page.tsx
  - src/app/design/page.tsx
  - src/app/services/page.tsx
  - src/app/projects/page.tsx
  - src/app/about-us/page.tsx
  - src/app/privacy-policy/page.tsx
  - src/app/price-list/page.tsx
  - src/app/contacts/page.tsx
  - src/app/api/inquiry/route.ts
  - src/site/marketing/loadHomePage.ts
  - src/site/marketing/loadServicesPage.ts
  - src/site/marketing/loadProjectsPage.ts
  - src/site/marketing/loadAboutPage.ts
  - src/site/marketing/loadPrivacyPolicyPage.ts
  - src/site/marketing/loadContactsPage.ts
  - src/site/pricing/loadPriceListPage.ts
  - src/site/inquiry/processInquiry.ts
  - src/site/inquiry/inquiryTypes.ts
  - src/site/inquiry/readPublicContact.ts
  - src/site/pricing/formatCatalogLaborPrice.ts
  - src/site/pricing/listPublicCatalogBySection.ts
  - src/site/pricing/loadPricingCatalog.ts
  - src/site/pricing/pricingTypes.ts
  - src/site/marketing/assembleHomePageViewModel.ts
  - src/site/marketing/mapCatalogItems.ts
  - src/site/marketing/parseHomeData.ts
  - src/site/marketing/parsePagesData.ts
  - src/site/shared/readContentJson.ts
  - src/components/organisms/ServicesPageBody.tsx
  - src/components/organisms/ProjectsPageBody.tsx
  - src/components/organisms/AboutPageBody.tsx
  - src/components/organisms/PrivacyPolicyPageBody.tsx
  - src/components/templates/ServicesPageTemplate.tsx
  - src/components/templates/ProjectsPageTemplate.tsx
  - src/components/templates/AboutPageTemplate.tsx
  - src/components/templates/PrivacyPolicyPageTemplate.tsx
  - src/components/templates/PriceListPageTemplate.tsx
  - src/components/templates/ContactsPageTemplate.tsx
  - src/components/organisms/PriceListPageBody.tsx
  - src/components/organisms/ContactsPageBody.tsx
  - src/components/molecules/InquiryForm.tsx
  - content/home-hero.json
  - content/navigation.json
  - content/page-hero.json
  - content/about.json
  - content/privacy-policy.json
  - content/price-list-page.json
  - content/contacts.json
  - content/pricelist.json
---

# UI, Logic, and Data

How the split is understood. Screen appearance is in `DESIGN-SYSTEM.md`. Folders are in `TREE.md`.

## The three columns

| Column | What it holds                        | Where it lives                                                     |
| ------ | ------------------------------------ | ------------------------------------------------------------------ |
| UI     | What is visible and how it assembles | `src/theme/`, `src/components/`, `src/app/`                        |
| Logic  | Rules and actions                    | `src/site/pricing/`, `src/site/inquiry/`, `src/site/marketing/`, … |
| Data   | Texts, photos, prices, questions     | `content/*.json`                                                   |

The five levels (atom, molecule, organism, template, page) exist only inside UI.

## Why Data is separate

Services, projects, prices, and page copy change without touching a button, a card, or the header. That is why they are files:

- `content/services.json`
- `content/projects.json`
- `content/list-of-prices.json`
- Per-route JSON such as `content/pricing-page.json`, `content/contacts.json`

The price-list page reads the catalog through Logic (`src/site/pricing/`). Totals and validation are not written inside a component.

## Why Logic is not a screen level

`src/site/inquiry/` checks the fields and sends the inquiry. Personal data and mail access live there. They do not enter an atom or a card.

The contacts form stays UI; submission rules live in Logic and the `/api/inquiry` route is only a thin door.

`src/app/api/inquiry/route.ts` is a door to Logic. There are no rules inside it.

## Direction

The page is the seam. It reads Data, calls Logic, and fills the template.

Logic reads Data and does not paint a screen.

An atom, molecule, organism, and template do not read Data and do not call Logic. The button does not know the price. The card does not send email.
