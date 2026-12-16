# Calculator: exterior

Shared rules: [common.md](common.md).

| Branch | Visible steps | Notes |
| --- | --- | --- |
| exterior  | 4 (10 definitions) | one JSON, `path` field                             |

- `C5-2` Exterior has one JSON. Step 1 `materialPick` chooses `tiles`,
  `raised` or `stone`. Each later step carries `path` with one of those
  values. A step without `path` is common to all paths.
- `C5-3` `filterVisibleSteps` keeps steps whose `path` is empty or equals the
  chosen path. The old `visibleWhen` and `branchGate` conditions are removed.
- `C5-4` Each exterior path shows 4 steps: step 1 plus 3 of its own. The old
  stone steps `stoneBasePrep` and `stoneGroutSeal` are merged into one step,
  „Подготовка и довършителни работи“, with the union of their groups.
- `C5-5` Changing the answer of exterior step 1 makes the old path's answers
  invisible (`C4.2-7`). They are not deleted.
- `C5-6` Exterior prices the tiles and raised-floor options the catalog
  prices (owner, #101).
  Options without a catalog row keep their current behaviour. The mapping:

| Option                           | Code | Quantity             |
| -------------------------------- | ---- | -------------------- |
| `materialPick` `raised`          | E06  | `area` (raised path) |
| `tileFormat` `formatStandard`    | E01  | `area`               |
| `tileFormat` `formatLarge`       | E02  | `area`               |
| `tileFormat` new option, 120×120 | E08  | `area`               |
| `tilesDemolishFloor`             | R02  | its own m²           |
| `tilesDemolishScreed`            | R03  | its own m²           |
| `tilesNewScreed`                 | P07  | `area`               |
| `tilesWaterproof`                | H06  | `area`               |

Names follow `C8-4`. The stone path stays without prices (owner,
2026-12-09): its area is a band, not a typed m², so no stone option gets a
catalog code.
