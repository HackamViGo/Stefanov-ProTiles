/**
 * @file builds pricing estimate line rows from catalog items.
 */

import type { CatalogItem } from "../pricing/pricingTypes";
import type {
  EstimateLineItem,
  EstimateLineQuantity,
  MoneyMinor,
} from "./calculatorTypes";

function moneyMinor(amountMinor: number): MoneyMinor {
  return { currency: "EUR", amountMinor };
}

function lineTotalMinor(unitMinor: number, quantity: number): number {
  return Math.round(unitMinor * quantity);
}

/**
 * Builds a priced line with an explicit labor total.
 *
 * @param item - Catalog row supplying code and label.
 * @param quantity - Measured quantity for the line.
 * @param totalMinor - Labor total in minor currency units.
 * @returns Estimate line with priced or from-price labor.
 */
export function pricedLine(
  item: CatalogItem,
  quantity: EstimateLineQuantity,
  totalMinor: number,
): EstimateLineItem {
  const kind = item.laborPriceKind === "from_price" ? "from_price" : "priced";
  return {
    code: item.code,
    quantity,
    labelBg: item.titleBg,
    laborPricing: { kind, total: moneyMinor(totalMinor) },
  };
}

/**
 * Builds a quotation-only line.
 *
 * @param item - Catalog row supplying code and label.
 * @param quantity - Measured quantity for the line.
 * @returns Estimate line marked as quotation required.
 */
export function quotationLine(
  item: CatalogItem,
  quantity: EstimateLineQuantity,
): EstimateLineItem {
  return {
    code: item.code,
    quantity,
    labelBg: item.titleBg,
    laborPricing: { kind: "quotation_required" },
  };
}

/**
 * Builds a context row without a numeric price.
 *
 * @param code - Synthetic or catalog code for the row.
 * @param labelBg - Bulgarian label shown in the summary.
 * @param kind - Non-priced labor kind for display rules.
 * @returns Estimate line without a numeric labor total.
 */
export function contextEstimateLine(
  code: string,
  labelBg: string,
  kind: "quotation_required" | "inspection_required",
): EstimateLineItem {
  return {
    code,
    quantity: { value: 1, unit: "fixed" },
    labelBg,
    laborPricing: { kind },
  };
}

/**
 * Builds a complimentary labor line.
 *
 * @param item - Catalog row supplying code and label.
 * @returns Estimate line marked as complimentary labor.
 */
export function complimentaryLine(item: CatalogItem): EstimateLineItem {
  return {
    code: item.code,
    quantity: { value: 1, unit: "fixed" },
    labelBg: item.titleBg,
    laborPricing: { kind: "complimentary_labor" },
  };
}

/**
 * Builds a priced line from catalog unit price and quantity.
 *
 * @param item - Catalog row with unit labor price.
 * @param quantity - Measured quantity for the line.
 * @returns Estimate line with labor total from unit price × quantity.
 */
export function pricedFromCatalog(
  item: CatalogItem,
  quantity: EstimateLineQuantity,
): EstimateLineItem {
  const unitMinor = item.amountMinor ?? 0;
  const numericQty =
    quantity.unit === "fixed" || quantity.unit === "item"
      ? quantity.value
      : quantity.value;
  return pricedLine(item, quantity, lineTotalMinor(unitMinor, numericQty));
}

/**
 * Returns whether a line contributes to the labor subtotal.
 *
 * @param line - Estimate line to inspect.
 * @returns True for priced and from-price labor rows.
 */
export function lineContributesToSubtotal(line: EstimateLineItem): boolean {
  const kind = line.laborPricing.kind;
  return kind === "priced" || kind === "from_price";
}

/**
 * Returns the labor subtotal contribution for one line.
 *
 * @param line - Estimate line to sum.
 * @returns Minor-unit labor amount, or zero when the line is non-priced.
 */
export function lineSubtotalMinor(line: EstimateLineItem): number {
  if (!lineContributesToSubtotal(line)) return 0;
  const pricing = line.laborPricing;
  if (pricing.kind === "priced" || pricing.kind === "from_price") {
    return pricing.total.amountMinor;
  }
  return 0;
}
