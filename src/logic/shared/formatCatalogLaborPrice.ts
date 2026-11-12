/**
 * @file formats catalog labor prices for display.
 */

import type { PricingDisplayLabels } from "./pricingDisplayLabels";
import type { CatalogItem } from "./pricingTypes";

/** Fields required to format a labor price label. */
export type CatalogLaborPriceInput = Pick<
  CatalogItem,
  "laborPriceKind" | "unit" | "amountMinor" | "laborPriceCatalogBg"
>;

const eurFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats minor currency units as EUR.
 *
 * @param amountMinor - Amount in cents.
 * @param prefixFrom - Display label prefix when price is a from-price.
 * @returns Formatted price string.
 */
function formatMinorEur(amountMinor: number, prefixFrom?: string): string {
  const formatted = eurFormatter.format(amountMinor / 100);
  if (prefixFrom !== undefined && prefixFrom !== "") {
    return `${prefixFrom}${formatted}`;
  }
  return formatted;
}

/**
 * Builds the labor column label for a catalog row.
 *
 * @param item - Public catalog item.
 * @param labels - Display copy from pricing-display-labels.json.
 * @returns Display label for the labor price column.
 */
export function formatCatalogLaborPrice(
  item: CatalogLaborPriceInput,
  labels: PricingDisplayLabels,
): string {
  const { catalog, units } = labels;
  if (item.laborPriceCatalogBg !== undefined) {
    return item.laborPriceCatalogBg;
  }
  switch (item.laborPriceKind) {
    case "priced":
      return item.amountMinor !== undefined
        ? `${formatMinorEur(item.amountMinor)}${catalog.perUnitSeparator}${units[item.unit]}`
        : catalog.missingPrice;
    case "from_price":
      return item.amountMinor !== undefined
        ? `${formatMinorEur(item.amountMinor, catalog.prefixFrom)}${catalog.suffixLabor}`
        : catalog.fromOffer;
    case "quotation_required":
      return catalog.quotationRequired;
    case "inspection_required":
      return catalog.inspectionRequired;
    case "complimentary_labor":
      return catalog.complimentaryLabor;
    case "included_in_package":
      return catalog.includedInPackage;
    default:
      return catalog.missingPrice;
  }
}
