---
kind: standard
id: glossary-map
title: "Glossary map — jargon to code"
status: active
created: 2026-11-25
updated: 2026-12-08
owner: human
related:
  - GLOSSARY.md
  - ARCHITECTURE.md
  - project.config.json
  - docs/INDEX.md
---

## Glossary map

**Dev handbook.** Every internal product term from
[GLOSSARY.md](./GLOSSARY.md) that has a concrete place in the repo is listed
here with the exact symbol, path, or function. Read: _snippet + the jargon it
is for_.

Product meaning stays in the glossary. Layers, import direction, hooks, storage
keys, and The Hook flow: [ARCHITECTURE.md](./ARCHITECTURE.md). Component
inventory (exists / planned): [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).

Canonical route registry: `project.config.json` → `ui.routes` (stale entries
until issue #68). Public URLs and URL-segment to id maps:
`src/contracts/site/siteRoutes.ts` (`ADR-0041`).

## Page slugs (`<slug>`)

- `<home>` — `/` → `src/app/page.tsx`
- `<services>` — `/uslugi` → `src/app/uslugi/`
- `<projects>` — `/proekti` → `src/app/proekti/`
- `<price-list>` — `/ceni` → `src/app/ceni/` — **planned**
  (`C1-1` order)
- `<calculator>` — `/kalkulator` hub + branch segments — **planned**
  (`C1-1` order)
- `<about-us>` — `/za-nas` → `src/app/za-nas/`
- `<contacts>` — `/kontakti` → `src/app/kontakti/` — **planned**
  (`C1-1` order)
- `<privacy-policy>` — `/poveritelnost` → `src/app/poveritelnost/`

All calculator UI pieces (organisms and below):
[DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).

- **Resume badge (planned):** hub `StatusBadge` (muted variant, `C6-3`) held
  optionally by `BranchPick`; not rendered yet. Copy keys `resume*Bg` in
  `content/calculator/calculator-page.json` (`C4.4-4`). See
  [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).

## Calculator hooks, contracts, storage (**planned**)

Symbols and keys: [ARCHITECTURE.md](./ARCHITECTURE.md) (folder tree, Calculator
hooks, Browser storage). Hook file paths: location decided at build time.

Calculator Data paths: `content/calculator/calculator-page.json` (hub) and one
JSON per branch (location planned).

## Contacts symbols

- `contactForm` — form element name on `<contacts>`
- `message` — text field on that form
- `ContactButton` — molecule, kind `call` | `mail` (`K2-4`, `K2-5`) —
  **planned**
- Phone value — env `NEXT_PUBLIC_CONTACT_PHONE` (`K2-1`); label in
  `content/contacts/contacts.json`
- Payload read — hand-off validators (`K1-2`); see
  [ARCHITECTURE.md](./ARCHITECTURE.md)

## Tariff (price catalog)

- **Data file:** `content/site/list-of-prices.json`
  (`project.config.json` → `data.pricelist`)
- **Shared loader:** one loader for `<price-list>` and calculator — **planned**
  (`C1-2`)
- **Display labels:** `content/site/pricing-display-labels.json` (`C10-3`)
- **Shared helpers:** [ARCHITECTURE.md](./ARCHITECTURE.md) — **planned** (`C7-4`)

One catalog only — no second price JSON and no hardcoded amounts.

## Indicative price and badges

- **Indicative total** — `computeTotal` / `SummaryBoard` view model (planned
  contracts);
  product term in [GLOSSARY.md](./GLOSSARY.md).
- **Badge display** — `resolveBadge` (`C8-5`); `inspection_required` and
  `quotation_required` map to one badge „след оглед“. Pricing helpers:
  [ARCHITECTURE.md](./ARCHITECTURE.md).
- **Base package group** — group flag `basePackage` in the branch JSON
  (`C8-14`).

## Site visit request

- **Copy:** `content/site/navigation.json` → `contactLabel`, `contactHref`
- Product term: [GLOSSARY.md](./GLOSSARY.md) (`Site visit request`)

Navigation only to `<contacts>` — not a Service and not an after-visit badge.

## Service / Project / Gallery (Data entry)

- **Service:** `content/services/services.json` → `src/logic/services/`
- **Project:** `content/projects/projects.json` → `src/logic/projects/`
- **Gallery:** project media under `public/media/` (see images guide)
