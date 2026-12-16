# Calculator: bathroom

Shared rules: [common.md](common.md).

| Branch | Visible steps | Notes |
| --- | --- | --- |
| bathroom  | 4                  | developed area, demolition, tiles, details         |

- `C5-1` The bathroom step `tilesAndGrout` (groups `tileFormat` and `grout`,
  both exclusive, `tileFormat` required) comes back from `main` after the
  demolition step, with `main`'s texts. Pricing:
  - `formatStandard` (up to 60 cm) and `groutCement` are in the package. They
    add no line.
  - A format option with `baseCatalogCode` is a per-m² surcharge: its catalog
    price minus the base row's price, times the band's area
    (`quantityFrom: "area"`). T04 − T01 = 35 € − 32 € = 3 €/м²; T05 − T01 =
    45 € − 32 € = 13 €/м². The line reads `25 м² × 3 €`.
  - T06 and T07 have no catalog price. Their line shows the „след оглед“ badge
    (`C8-3`).
  - Epoxy grout (F02) is its full catalog price per m² times the band's area.
    Standard grout costs nothing, so there is no delta.
  - Without a band area (the „Не знам размерите“ escape) these lines show the
    „след оглед“ badge instead of an amount.
  - `baseCatalogCode` lives only in `bathroom.json`. `list-of-prices.json`
    gets no new field.
  - The card of a format with `baseCatalogCode` shows the surcharge, not the
    full price: „+3 € / м²“ for T04, „+13 € / м²“ for T05.
