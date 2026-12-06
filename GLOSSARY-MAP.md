---
kind: standard
id: glossary-map
title: "Glossary map — jargon to code"
status: active
created: 2026-11-25
updated: 2026-12-06
owner: human
related:
  - GLOSSARY.md
  - ARCHITECTURE.md
  - project.config.json
  - docs/INDEX.md
  - docs/reference/STATE.md
  - docs/reference/system-design.md
---

## Glossary map

**Dev handbook.** Every internal product term from
[GLOSSARY.md](./GLOSSARY.md) that has a concrete place in the repo is listed
here with the exact symbol, path, or function. Read: _snippet + the jargon it
is for_.

Product meaning stays in the glossary. Layers and forbidden patterns:
[ARCHITECTURE.md](./ARCHITECTURE.md). Canonical route registry:
`project.config.json`.

Code may still say `inquiry`, `estimate`, or `Offer*` — that is
implementation naming, not product language.

## Page slugs (`<slug>`)

- `<home>` — `/` → `src/app/home/page.tsx`
- `<services>` — `/services` → `src/app/services/`
- `<projects>` — `/projects` → `src/app/projects/`
- `<price-list>` — `/price-list` → `src/app/price-list/`
- `<calculator>` — `/calculator` → `src/app/calculator/`
- `<about-us>` — `/about-us` → `src/app/about-us/`
- `<contacts>` — `/contacts` → `src/app/contacts/`
- `<privacy-policy>` — `/privacy-policy` → `src/app/privacy-policy/`

Registry SoT: `project.config.json` → `ui.routes`.

## Calculator v2 target UI (STATE §3)

Planned symbols for the rebuild; legacy names stay below until Phase 6.
Detail: [docs/reference/STATE.md](docs/reference/STATE.md) §3,
[docs/reference/calculator-target-ui-rebuild.md](docs/reference/calculator-target-ui-rebuild.md).

- **BranchPick** — hub molecule (`BranchButton` + `BranchIcon` + copy).
- **BranchButton** / **BranchIcon** — hub picker atoms.
- **BranchPicker** — hub organism (`BranchPick` ×4).
- **QuestionBoard** — branch question organism; **SummaryBoard** — Summary
  organism (final **The Hook** actions).
- **Hooks:** `useQuestionBoard`, `useSummaryBoard` —
  `src/ui/hooks/calculator/questionBoard/`,
  `src/ui/hooks/calculator/summaryBoard/` (two public hook files).
- **Templates:** `PickerTemplate`, `BranchTemplate` —
  `src/ui/components/templates/calculator/`.

## Step Card

- **Card UI:** `CalculatorStepCard` —
  `src/ui/components/molecules/calculator/CalculatorStepCard.tsx`
- **Props:** `CalculatorStepCardProps` (`calculatorStepCardTypes.ts`)
- **Progress:** `resolveCalculatorStepProgress`
- **Host:** `CalculatorStep` —
  `src/ui/components/organisms/calculator/CalculatorStep.tsx`
- **Options UI:** `CalculatorChoiceCards`, `OptionGroup`,
  `CalculatorQuantityCards`
- **Flow hook:** `useCalculatorFlow` —
  `src/ui/hooks/calculator/useCalculatorFlow.ts`

## Summary / Summary sidebar

- **Shell:** `OfferSummaryShell` (`offerSummaryShell.tsx`)
- **Body:** `OfferSummaryBody` (`offerSummaryBody.tsx`)
- **Calculator host:** `CalculatorOffer` —
  `src/ui/components/organisms/calculator/CalculatorOffer.tsx`
- **On `<contacts>`:** `InquiryOfferSummary` —
  `src/ui/components/organisms/contacts/InquiryOfferSummary.tsx`
- **Line visibility:** `visibleOfferLines` (`offerLineVisibility.ts`)
- **Pure math (impl.):** `recomputeEstimate`, `estimateFlow*` under
  `src/contracts/calculator/`
- **Session output:** `useCalculatorOutputSession` /
  `CalculatorOutputSession`

Product name is **Summary**; symbols may still say `Offer` / `estimate`.

## The Hook

- **Client submit:** `useInquiryForm` → `POST /api/inquiry`
- **Form UI:** `InquiryForm` —
  `src/ui/components/organisms/contacts/InquiryForm.tsx`
- **HTTP door:** `src/app/api/inquiry/route.ts`
- **Accept / validate:** `processInquirySubmission` —
  `src/logic/contacts/processInquiry.ts`
- **Webhook send:** `deliverInquiryToWebhook`
- **Labels (impl.):** `InquiryFormLabels` —
  `src/contracts/contacts/inquiryFormLabels.ts`
- **Page template:** `ContactsPageTemplate`

Product name is **The Hook**; HTTP and symbols may still say `inquiry`.

## Tariff (price catalog)

- **Data file:** `content/site/list-of-prices.json`
  (`project.config.json` → `data.pricelist`)
- **Parse:** `parsePricingCatalog` —
  `src/logic/shared/parsePricingCatalog.ts`
- **Load:** `loadPricingCatalog`
- **Calculator feed:** `buildCalculatorCatalog` —
  `src/logic/calculator/buildCalculatorCatalog.ts`
- **`<price-list>`:** `loadPriceListPage` → `PriceListPageTemplate` /
  `PriceCatalogBlocks`
- **Hook append copy:** `loadInquiryCalculatorAppend` +
  `content/calculator/inquiry-calculator-append.json`

One catalog only — no second price JSON and no hardcoded amounts.

## Calculator → contacts handoff (Summary attach)

- **Query parse:** `parseCalculatorHandoff` / `CalculatorHandoff` —
  `src/contracts/calculator/calculatorHandoff.ts`
- **Page load:** `loadContactsHandoff` —
  `src/logic/contacts/loadContactsHandoff.ts`
- **View model:** `ContactsHandoffViewModel` —
  `src/contracts/contacts/contactsHandoff.ts`
- **Branch map:** `calculatorBranchToServiceCategory`

## Site visit request

- **Copy:** `content/site/navigation.json` → `contactLabel`, `contactHref`
- **Chrome:** `loadSiteChrome` → `SiteChromeViewModel.header`
- **Header UI:** `SiteHeader` CTA (`contactHref` / `contactLabel`)

Navigation only to `<contacts>` — not a Service and not an after-visit badge.

## After-visit price status

- **Badge union:** `CalculatorBadge` —
  `"inspection" | "quotation" | "included" | "gift"` in `viewModels.ts`
- **Kind → badge:** `badgeForKind` in `estimateFlowMaterialize.ts`
- **After-visit group:** `afterVisitGroupBg` / after-visit lines on the
  estimate view model
- **Option badges:** `option.badge` on Step Card choice / quantity cards

## Service / Project / Gallery (Data entry)

- **Service:** `content/services/services.json` → `src/logic/services/`
- **Project:** `content/projects/projects.json` → `src/logic/projects/`
- **Gallery:** project media under `public/media/` (see images guide)

## Flow reminder (not a second glossary)

- **Tariff** feeds `<price-list>`, `<calculator>` **Summary**, and **The Hook**
  appends.
- `<calculator>` UI shape: **Step Card** (left) + hooks/math (middle) +
  **Summary** (right / final).
- Last calculator step continues to `<contacts>` for **The Hook**.
- Exact commercial figure only after a physical **Site visit**.
