# Design-token / CSS gaps

**Gate:** `npm run audit:design-tokens` (must exit 0).

| Scanner (`scripts/css-audit/`) | Role                                                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `scanDesignTokens`             | unused, near-dupe, site tier leaks, site/theme rgb, semantic raw hex, primitive-hosts-semantic, site theme selector, footer-always-dark |
| `scanCssOwnership`             | foreign `@media` hosted in `footer.css`                                                                                                 |

Partition: site `rgb()` ≠ themes charcoal/black `rgb()`; ownership ≠ color rules. No double-counting across scanners.

Last cleared: 2026-11-06 (task 004) — 37 → 0.
