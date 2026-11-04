---
kind: standard
id: tree
title: "Project tree — Stefanov ProTiles"
status: draft
created: 2026-11-03
updated: 2026-11-04
owner: human
related:
  - ARCHITECTURE.md
  - DESIGN-SYSTEM.md
  - docs/standards/naming.md
  - .dependency-cruiser.cjs
  - .dependency-cruiser.mjs
  - project.config.json
---

# Tree

Three columns: **UI** (`src/`), **Logic** (`src/site/`), **Data** (`content/`). Docs live in `docs/`. Scripts live in `scripts/`. Static assets live under `public/`. Screen appearance is in `DESIGN-SYSTEM.md`.

The page is the seam. It reads Data, calls Logic, and fills the template. Logic reads Data and does not paint a screen. An atom, molecule, organism, and template do not read Data and do not call Logic.

Each folder lists its own files on the same line. For `public/`, only folders are shown. Excluded: `node_modules/`, `.next/`, `.git/`, coverage/build caches.

```
.
├── content/ — about.json  calculator-page.json  chrome-ui.json  contacts.json  footer.json  home.json  navigation.json  pages.json  pricing-catalog.json  pricing-page.json  privacy-policy.json  projects.json  services.json  testimonials.json  trust-points.json
├── src/
│   ├── app/ — globals.css  layout.tsx  page.tsx
│   │   ├── about-us/ — page.tsx
│   │   ├── api/
│   │   │   └── inquiry/ — route.ts
│   │   ├── calculator/ — page.tsx
│   │   ├── contacts/ — page.tsx
│   │   ├── design/ — page.tsx
│   │   ├── price-list/ — page.tsx
│   │   ├── privacy-policy/ — page.tsx
│   │   ├── projects/ — page.tsx
│   │   └── services/ — page.tsx
│   ├── components/
│   │   ├── atoms/ — Button.tsx  Container.tsx  NavLink.tsx  Panel.tsx  SkipLink.tsx
│   │   ├── molecules/ — BrandLockup.tsx  ContactDetails.tsx  EmptyState.tsx  SectionHeading.tsx  ServiceCard.tsx  ThemeMenu.tsx  ThemeMenuIcon.tsx
│   │   ├── organisms/
│   │   │   ├── contacts/ — InquiryForm.tsx
│   │   │   ├── home/ — Hero.tsx  ProcessSection.tsx  ProjectGallery.tsx  Testimonials.tsx  TrustStrip.tsx
│   │   │   ├── layout/ — SiteFooter.tsx  SiteHeader.tsx
│   │   │   ├── pricing/ — PriceCatalogSection.tsx
│   │   │   ├── services/ — ServicesGrid.tsx
│   │   │   └── shared/ — CtaBanner.tsx  PageHero.tsx  ProseSection.tsx
│   │   └── templates/ — AboutPageTemplate.tsx  CalculatorPageTemplate.tsx  ContactsPageTemplate.tsx  HomePageTemplate.tsx  homePageTemplateTypes.ts  PriceListPageTemplate.tsx  PrivacyPolicyPageTemplate.tsx  ProjectsPageTemplate.tsx  ServicesPageTemplate.tsx  SiteShellTemplate.tsx
│   ├── hooks/ — useInquiryForm.ts  useMobileHeaderNav.ts  useThemeChoice.ts
│   ├── site/
│   │   ├── calculator/ — index.ts  loadCalculatorPage.ts
│   │   ├── chrome/ — loadSiteChrome.ts  parseNavigation.ts
│   │   ├── inquiry/ — inquiryTypes.ts  processInquiry.ts  readPublicContact.ts
│   │   ├── marketing/ — assembleHomePageViewModel.ts  loadAboutPage.ts  loadContactsPage.ts  loadHomePage.ts  loadPrivacyPolicyPage.ts  loadProjectsPage.ts  loadServicesPage.ts  mapCatalogItems.ts  parseHomeData.ts  parsePagesData.ts
│   │   ├── pricing/ — formatCatalogLaborPrice.ts  listPublicCatalogBySection.ts  loadPriceListPage.ts  loadPricingCatalog.ts  pricingTypes.ts
│   │   └── shared/ — readContentJson.ts
│   └── theme/ — tokens.css
│       ├── site/ — base.css  brand.css  buttons.css  footer.css  header.css  hero.css  inquiry.css  pricing.css  sections.css  theme-menu.css
│       └── tokens/ — index.css  primitives.css  scale.css  themes.css
├── public/
│   └── media/
├── scripts/ — check-tsdoc.ts
└── docs/
    ├── diagrams/
    ├── plan/ — checklist.md
    ├── schemas/ — document.schema.yaml  tsdoc-tags.yaml
    ├── standards/ — decisions.md  error-handling.md  naming.md  runbooks.md  secrets.md  tech-stack.md  testing.md  tsdoc.md
    ├── superpowers/
    │   └── plans/ — 2026-11-04-remaining-routes-from-pro.md
    └── templates/ — decision.md  runbook.md
```

Direction inside UI: an atom does not know a molecule. A molecule uses only atoms. An organism uses atoms and molecules. A template arranges organisms. The page fills the template.
