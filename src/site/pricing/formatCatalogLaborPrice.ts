/**
 * @file UI-LOGIC-DATA.md — formats catalog labor prices for display.
 */

import type { CatalogItem } from "./pricingTypes";

const eurFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const UNIT_LABELS_BG: Record<CatalogItem["unit"], string> = {
  m2: "m²",
  linear_m: "л.м.",
  item: "бр.",
  fixed: "фиксирана",
  percent: "%",
};

/**
 * Formats minor currency units as EUR.
 *
 * @param amountMinor - Amount in cents.
 * @param options - Optional prefix for from-price rows.
 * @returns Formatted price string.
 */
function formatMinorEur(
  amountMinor: number,
  options?: { prefixFrom?: boolean },
): string {
  const formatted = eurFormatter.format(amountMinor / 100);
  return options?.prefixFrom === true ? `от ${formatted}` : formatted;
}

/**
 * Builds the labor column label for a catalog row.
 *
 * @param item - Public catalog item.
 * @returns Display label for the labor price column.
 */
export function formatCatalogLaborPrice(item: CatalogItem): string {
  if (item.laborPriceCatalogBg !== undefined) {
    return item.laborPriceCatalogBg;
  }
  switch (item.laborPriceKind) {
    case "priced":
      return item.amountMinor !== undefined
        ? `${formatMinorEur(item.amountMinor)} / ${UNIT_LABELS_BG[item.unit]}`
        : "—";
    case "from_price":
      return item.amountMinor !== undefined
        ? `${formatMinorEur(item.amountMinor, { prefixFrom: true })} (труд)`
        : "от оферта";
    case "quotation_required":
      return "след оглед / оферта";
    case "complimentary_labor":
      return "подарък (труд)";
    case "included_in_package":
      return "включено в пакета";
    default:
      return "—";
  }
}
