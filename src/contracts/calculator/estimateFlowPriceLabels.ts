/**
 * @file estimate offer line price and quantity note formatting.
 */

import { formatMinorEur } from "./formatMinorEur";
import type {
  CalculatorCatalogItem,
  CalculatorDisplayLabels,
} from "./estimateFlowTypes";

type QuantityUnit = Exclude<CalculatorCatalogItem["unit"], "fixed">;

/**
 * Formats a catalog unit price for quantity notes.
 *
 * @param unitPriceMinor - Per-unit amount in minor currency.
 * @param unit - Billing unit id.
 * @param labels - Display catalog strings and unit suffixes.
 * @returns Label such as `16 € / m²`.
 */
function formatUnitPriceLabel(
  unitPriceMinor: number,
  unit: QuantityUnit,
  labels: CalculatorDisplayLabels,
): string {
  return `${formatMinorEur(unitPriceMinor)}${labels.catalog.perUnitSeparator}${labels.units[unit]}`;
}

/** Inputs for a quantity note that includes per-unit price. */
export type QuantityNoteUnitPrice = {
  /** Display catalog strings and unit suffixes. */
  labels: CalculatorDisplayLabels;
  /** Per-unit catalog amount in minor currency. */
  unitPriceMinor: number;
};

/**
 * Formats the line-total price label (no unit suffix on quantity-priced lines).
 *
 * @param item - Catalog row driving presentation kind.
 * @param labels - Display catalog strings.
 * @param amountMinor - Resolved line total in minor currency.
 * @returns Bulgarian price label for the offer row.
 */
export function formatPricedLineLabel(
  item: CalculatorCatalogItem,
  labels: CalculatorDisplayLabels,
  amountMinor: number,
): string {
  if (item.laborPriceKind === "from_price") {
    const amount = formatMinorEur(amountMinor);
    if (item.unit === "fixed") {
      return `${labels.catalog.prefixFrom}${amount}${labels.catalog.suffixLabor}`;
    }
    return `${labels.catalog.prefixFrom}${amount}`;
  }
  return formatMinorEur(amountMinor);
}

/**
 * Quantity note for a catalog line when multiplier is positive.
 *
 * @param unit - Catalog unit enum.
 * @param multiplier - Applied quantity factor.
 * @param unitLabel - Localized unit suffix.
 * @param unitPrice - Display labels and per-unit amount when present.
 * @returns Note such as `15 m² × 16 € / m²` or `15 m²`.
 */
export function buildQuantityNote(
  unit: CalculatorCatalogItem["unit"],
  multiplier: number,
  unitLabel: string,
  unitPrice?: QuantityNoteUnitPrice,
): string | undefined {
  if (unit === "fixed" || multiplier <= 0) {
    return undefined;
  }
  const base = `${String(multiplier)} ${unitLabel}`;
  if (unitPrice === undefined) {
    return base;
  }
  const unitPriceLabel = formatUnitPriceLabel(
    unitPrice.unitPriceMinor,
    unit,
    unitPrice.labels,
  );
  return `${base}${unitPrice.labels.catalog.quantityTimesSeparator}${unitPriceLabel}`;
}
