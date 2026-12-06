---
kind: standard
id: glossary
title: "Stefanov ProTiles glossary"
status: active
created: 2026-11-22
updated: 2026-12-06
owner: human
related:
  - GLOSSARY-MAP.md
  - ARCHITECTURE.md
  - docs/INDEX.md
  - docs/reference/STATE.md
  - docs/reference/system-design.md
---

## Glossary

**Internal dictionary.** When an agent (or human) is unsure what a product
word means in this project — look here first. English term first; Bulgarian in
parentheses matches site copy. Same Bulgarian words can mean different
concepts — see Homonyms.

Exact code symbols and paths for these terms:
[GLOSSARY-MAP.md](./GLOSSARY-MAP.md). Layers: [ARCHITECTURE.md](./ARCHITECTURE.md).

**Write public routes as `<slug>`** (one of the eight page slugs). Example:
`<contacts>`, `<calculator>`. Avoid bare path prose when you mean the page id.

**Use:** `Step Card`, `Summary`, `The Hook`. **Avoid in product language:**
`Estimate`, `Inquiry` (HTTP/code names like `/api/inquiry` or `useInquiryForm`
may stay as implementation only — see the map).

## Pages (`<slug>`)

- `<home>` — hub; carries the **Site visit request** CTA in the hero.
- `<services>` — **Service** offerings (bathroom, interior, exterior, stairs).
- `<projects>` — showcase **Project** + **Gallery**.
- `<price-list>` — published **Price list** (same catalog as the calculator).
- `<calculator>` — answers in → **Summary** out.
- `<about-us>` — who Stefanov ProTiles is.
- `<contacts>` — form that produces **The Hook**; target of **Site visit
  request**.
- `<privacy-policy>` — privacy copy.

## Site

- `Service` (Услуга) - A tile-related job the business sells (bathroom,
  flooring, …), shown on the `<services>` routes. Avoid: Product, package.

- `Project` (Проект) - A completed or showcase job with photos under
  `<projects>`. Avoid: Portfolio item, case study.

- `Gallery` (Галерия) - The set of images for one `Project`. Avoid: Album,
  carousel.

- `Price list` (Цени) - Published rates on `<price-list>`.

- `Tariff` (Ценоразпис) - The single price catalog that feeds `<price-list>`,
  `<calculator>` `Summary`, and `The Hook` appends. Avoid: Quote; do not say
  Price list when you mean the catalog itself.

- `Page slug` - One of the eight public routes above. Write it as `<slug>`.
  Avoid: Path / Marketing page when you mean the route id.

## Calculator (`<calculator>`)

- `Summary` (Оферта / Обобщение) - The customer’s provisional calculation from
  `<calculator>` (catalog + answers). Not the final commercial figure after a
  `Site visit`. UI shell: `Summary sidebar` only. Avoid: Quote, invoice,
  Estimate, `Запитване`.

- `Step Card` (Клон) - Question column: branch name, n/N, question, options.
  Avoid: Form, wizard page. Legacy name; calculator v2 uses `QuestionBoard`.

- `Summary sidebar` - The `Summary` panel. One name everywhere: beside the
  `Step Card`, full-width after the last step, or on `<contacts>` next to the
  form. Layout may change; the name does not. Avoid: A second name per screen.
  Calculator v2 organism: `SummaryBoard`.

- `BranchPick` - Hub molecule: one category tile (`BranchButton` +
  `BranchIcon` + title/description).

- `BranchButton` - Square hub picker tile control (atom).

- `BranchIcon` - Category icon image inside a hub tile (atom).

- `SummaryBoard` - Calculator organism: live or final `Summary` panel,
  `SummaryRow` lines, final actions, optional `SummaryBar`; hands off to
  `<contacts>` for **The Hook**.

- `QuestionBoard` - Calculator organism: progress, step titles, answer
  cards, navigation, optional `DecisionDialog`.

- `BranchPicker` - Hub organism: four `BranchPick` tiles.

- `ChoiceCard` / `QuantityCard` - Answer molecules on `QuestionBoard`.

- `PickerTemplate` / `BranchTemplate` - Calculator templates composing hub
  or branch organisms (no copy, no state).

## Contacts (`<contacts>`)

- `The Hook` - What the owner receives after the contacts form is submitted:
  form fields plus the attached `Summary` when one was handed off. Customer
  keeps the `Summary`; owner gets `The Hook`. The form and the calculator
  control that opens `<contacts>` with the `Summary` are part of this flow —
  not separate terms. Avoid: Lead, ticket, order, Inquiry, Estimate.

## Visits

- `Site visit` (Оглед — physical) - Free inspection at the property. Exact
  pricing happens after this. Avoid: Audit, review; mixing with badges or the
  header CTA.
- `Site visit request` (Заяви оглед — header / hero CTA) - Navigation only to
  `<contacts>`. Not a `Service`, not a catalog line, not a badge.
- `After-visit price status` (След оглед / Оглед / Оферта as badges) - Catalog
  line with no fixed online price; needs a `Site visit`. Not a Service, not a
  gift, not the header CTA.

## Folders (stop)

- `` `<slug>/` `` - Stop, ask the owner.
- `site/` - Stop, ask the owner.
- `shared/` - Stop, ask the owner.

## Homonyms

- Заяви оглед (header / hero) → `Site visit request`
- СЛЕД ОГЛЕД / ОГЛЕД / ОФЕРТА (badges) → `After-visit price status`
- Обобщение / ориентировъчна оферта (UI) → `Summary` / `Summary sidebar`
- Calculator left column → `Step Card`
- Запитване (what the owner gets) → `The Hook`
- Оглед (at the property) → `Site visit`
