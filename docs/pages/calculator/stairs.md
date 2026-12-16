# Calculator: stairs

Shared rules: [common.md](common.md).

| Branch | Visible steps | Notes |
| --- | --- | --- |
| staircase | 4                  | `requireEveryQuantity`, `step: 1`                  |

- `C3-2` `staircase` keeps its name in the branch id, the JSON and the slug.
- `C8-8` Stairs: `billableWidth = max(width, 1 m)`, `perStep = billableWidth
× price per m`, `lineTotal = count × perStep`. The copy says prices are per
  1 m of tread and that under 1 m counts as 1 m. A shape surcharge is its own
  explicit line (curved +20%, spiral +40%).
