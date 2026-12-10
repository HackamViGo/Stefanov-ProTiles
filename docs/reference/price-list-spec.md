---
kind: standard
id: price-list-spec
title: "Price list page specification"
status: active
created: 2026-12-07
updated: 2026-12-08
owner: human
---

## Price list page specification

Contract for `<price-list>`, the first page rebuilt after the reset. Rule IDs
start with `P`. Tests cite them as `// spec: P2-1`. General rules live in
`SPEC.md`.

## 1. Data

- `P1-1` The page reads `content/site/list-of-prices.json` only through the
  shared catalog loader. It owns no second copy of any price or name.
- `P1-2` Only rows with `visibility: public` are shown.
- `P1-3` The catalog schema belongs to the shared loader. It knows nothing
  about the calculator. Rows that no calculator option uses are normal.

## 2. Layout

- `P2-1` The page is `PageHero` (full) plus one section per catalog `section`
  value, in catalog order. Each section has a title and a table.
- `P2-2` A row shows the name (`titleBg`), the unit and the price.
- `P2-3` On mobile each table becomes a list of cards.
- `P2-4` There is no search, no filter and no collapsing. An interactive
  catalog is a backlog item.
- `P2-5` A muted note sits directly under the „Пакети за баня“ (`bathroom`)
  table, as on main: `siliconeNote` in `pricing-page.json`, „В пакетите за
  баня трудът за силикониране е от нас“.
- `P2-6` The page does not show the tariff date (`effectiveFrom`) or the VAT
  status.

## 3. Price display

- `P3-1` A `priced` row shows `unit price` with its unit, for example
  `32 € / м²`.
- `P3-2` A `from_price` row shows `от 1500 €`.
- `P3-3` Rows without a real price (`included_in_package`,
  `complimentary_labor`, `inspection_required`, `quotation_required`) show
  their badge and never a number. `inspection_required` and
  `quotation_required` share one badge, „след оглед“. Badges are the same as
  in the calculator (`C8-5`).
- `P3-4` A row with `laborPriceCatalogBg` shows that label instead of a
  number. The row stays 0 plus a badge.
- `P3-5` Formatting and badges use the shared pricing helpers in
  `src/contracts/pricing/`. The calculator uses the same helpers.
- `P3-6` The square-metre unit is the Cyrillic „м²“, never the Latin „m²“.
  This holds for the unit column and for catalog names (`titleBg`).

## 4. Copy

- `P4-1` Page copy lives in its own JSON under `content/`. Names and prices
  are never copied into it.
- `P4-2` The page title stays „Цени и оферти“. The „оферта“ sweep does not
  touch it.

## 5. Tests

- `P5-1` A parse test checks the catalog schema against the real JSON.
- `P5-2` A render test checks that badge rows show no number and `from_price`
  rows show „от“.

## 6. Open items

None. The tariff date and VAT question is settled by `P2-6`.

## 7. Enforcement map

A rule is checked by a test that cites its ID, unless it is listed here.

- gate: `P1-3`.
- manual: `P2-3`, `P2-4`, `P2-5`, `P2-6`, `P4-1`, `P4-2`, `P5-1`, `P5-2`.
