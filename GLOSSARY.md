---
kind: standard
id: glossary
title: "Stefanov ProTiles glossary"
status: active
created: 2026-11-22
updated: 2026-12-08
owner: human
related:
  - GLOSSARY-MAP.md
  - ARCHITECTURE.md
  - docs/INDEX.md
---

## Glossary

**Internal dictionary.** When an agent (or human) is unsure what a product
word means in this project — look here first. English term first. Bulgarian in
parentheses only on entries below that already carry an approved gloss (from
SPEC or prior owner copy). Same English words can mean different concepts — see
Homonyms.

Exact code symbols and paths:
[GLOSSARY-MAP.md](./GLOSSARY-MAP.md). Layers: [ARCHITECTURE.md](./ARCHITECTURE.md).
Component inventory: [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).

**Write public routes as `<slug>`** (one of the eight page slugs). Example:
`<contacts>`, `<calculator>`. Avoid bare path prose when you mean the page id.
The real URLs are Bulgarian (`/kontakti`, `/kalkulator`); the table is
`src/contracts/site/siteRoutes.ts` (`ADR-0041`).

**Use:** `QuestionBoard`, `SummaryBoard`, `The Hook`. **Avoid in product
language:** `Estimate`, `Inquiry` (retired implementation names).

## Pages (`<slug>`)

- `<home>` — landing page.
- `<services>` — **Service** offerings (bathroom, interior, exterior, stairs).
- `<projects>` — showcase **Project** + **Gallery**.
- `<price-list>` — published **Price list** (same catalog as the calculator).
- `<calculator>` — **Hub** (`C3-1`): four branch tiles and resume badges only;
  branch work happens on `<calculator>/{bathroom,interior,exterior,staircase}`.
- `<about-us>` — who Stefanov ProTiles is.
- `<contacts>` — `contactForm` (form name) and `message` (text field); reads
  hand-off when present.
- `<privacy-policy>` — privacy copy.

## Site

- `Service` (Услуга) — A tile-related job the business sells, shown on
  `<services>`. Avoid **package** as a name for a Service; the catalog value
  `included_in_package` is a `laborPriceKind`, not this term.

- `Project` (Проект) — A completed or showcase job with photos under
  `<projects>`. Avoid: Portfolio item, case study.

- `Gallery` (Галерия) — The set of images for one `Project`. Avoid: Album,
  carousel.

- `Price list` (Цени) — Published rates on `<price-list>`.

- `Tariff` (Ценоразпис) — The single price catalog that feeds `<price-list>`,
  calculator `SummaryBoard` lines, and the hand-off payload. Avoid **Quote** as
  the product word; `quotation_required` is a catalog kind.

- `Page slug` — One of the eight public routes above. Write it as `<slug>`.
  Avoid: Path / Marketing page when you mean the route id.

## Calculator hub and branches

- `Hub` — Route `<calculator>` only: four tiles, optional resume badges, no
  steps, no `SummaryBoard`, no prices (`C3-1`).

- `Branch` / `branch page` — One of `bathroom`, `interior`, `exterior`,
  `staircase` on its own URL (`C3-2`). Branch id `staircase` → hand-off
  `service` value `stairs` (`C3-2`, `C9.2-3`).

- `Step` — One question screen inside a branch. Count and copy come from JSON
  (`C3-4`).

- `QuestionBoard` — Question column on a branch step (progress, titles,
  choices, quantities). See [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md). Avoid
  **Form** as the product word; `contactForm` is the contacts form element name.

- `SummaryBoard` (Обобщение / ориентировъчна цена) — One product concept with
  three UI modes: live (next to or below `QuestionBoard`), final (full width
  after the last step or a `skip_to_final` escape), embedded (read-only on
  `<contacts>`). See [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md). Avoid **Quote** /
  **Offer** as product words (`Offer lines` is the `C10-3` label only);
  `quotation_required` is a catalog kind.

- `Indicative price` — The total label in a `SummaryBoard`, always
  „Ориентировъчна цена“ (`C8-16`). Never guaranteed; exact price follows a
  **Site visit** (`C8-13`).

- `Base package group` — The one group a branch JSON marks as its base
  packages (bathroom size, `C8-14`). Only it can make the total read „от X €“
  (`C8-10`).

- `Commit` / `committed` — Answers saved to storage when Continue fires or
  auto-advance commits (`C4.2-1`). Mid-step edits are a **draft** only.

- `Draft` — In-memory answers for the step being edited; lost on refresh
  (`C4.2-2`).

- `Visible path` — Steps and answers that count for lines and totals on the
  current branch path (`C4.2-7`, `C5-2` **path** on exterior).

- `Final state` — Last visible step committed or `skip_to_final` taken
  (`C4.2-9`); shows final `SummaryBoard` layout.

- `Resume badge` / `resume dialog` — Hub `StatusBadge` „Започната“ (muted,
  lights up on tile hover) and `DecisionDialog` when fresh progress exists
  (`C4.4-1`, `C4.4-2`).

- `Escape` — Optional „Не знам…“ action on a step (`C4.1-3`).

- `Step prompt` — `DecisionDialog` on Continue when a watched quantity is
  positive; the debris prompt adds R05 on „Да“ (`C4.1-10`).

- `Measured value` — Value from a choice that later quantity rows use
  (`C4.1-4`).

- `Multiplier` / `catalog price` — Line math: `amountMinor = catalog price ×
multiplier` (`C8-1`).

- `Pattern surcharge` — Separate line: percent of the tile or stone laying
  line(s) of the same step (`C8-7`).

- `Shape surcharge` — Own explicit percent on stairs (curved +20%, spiral
  +40%) (`C8-8`).

- `Hand-off payload` — SummaryBoard output for `<contacts>` after The Hook
  (`C9.2-3`). Storage keys and flow: [ARCHITECTURE.md](./ARCHITECTURE.md).

- `Embedded mode` — `SummaryBoard` on `<contacts>` in read-only hand-off view
  (`C9.1-1`).

- `Deep link` / `channel` — Later: `wa.me`, `viber://`, `tel:` prefilled from
  `message` (`C9.3-1`); no server POST.

- `contactForm` / `message` — On `<contacts>`, `contactForm` is the form
  element name and `message` is its text field (`C1-4`).

- `Golden scenario` — Owner-approved answer set with expected lines/total in
  tests (`C11-3`).

- `tariffVersion` — Catalog version stored in progress and hand-off; mismatch
  clears resume (`C4.3-3`).

Calculator SPEC §6 components (`BranchPick`, `QuestionBoard`, …): see
[DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) for level and status.

## Contacts (`<contacts>`)

- `The Hook` — Final-screen action on the calculator `SummaryBoard` that starts
  the hand-off (`C9.2-1`, `C9.2-4`). Avoid **Lead** as the name for this action;
  **lead** may still name the agent role in tooling docs.

- `ContactButton` — One button to reach the business: kind `call` („Обадете
  се“) or `mail` („Пишете ни“) (`K2-4`, `K2-5`). Reused by the phone channel
  (`C6-2`).

## Visits

- `Site visit` (Оглед — physical) — Free inspection at the property. Exact
  pricing happens after this. Avoid **Audit** / **review** as product words for
  this visit; **reviewer** is an agent role; documents audit is unrelated
  work.

- `Site visit request` (Заявете оглед) — Navigation label for `<contacts>`. Not
  a `Service`, not a catalog line, not a badge.

- `Badge kind (non-priced row)` — Catalog `laborPriceKind` with amount 0 and
  badge copy (`C8-5`): `included_in_package`, `complimentary_labor`,
  `inspection_required`, `quotation_required`.

- `After-visit price status` — Rows whose badge is „след оглед“ (`C8-5`
  kinds `inspection_required` and `quotation_required` share it).

## Folders (stop)

- `` `<slug>/` `` — Stop, ask the owner.
- `site/` — Stop, ask the owner.
- `shared/` — Stop, ask the owner.

## Homonyms

- Заявете оглед → `Site visit request`
- Badge strings from `C8-5` → see `Badge kind` / `After-visit price status`
- Обобщение / ориентировъчна цена (UI) → `SummaryBoard`
- Calculator left column → `QuestionBoard`
- Final-screen hand-off action → `The Hook`
- Оглед (at the property) → `Site visit`
