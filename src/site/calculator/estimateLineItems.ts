/**
 * @file UI-LOGIC-DATA.md — builds pricing estimate line rows from catalog items.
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
 */
export function lineContributesToSubtotal(line: EstimateLineItem): boolean {
  const kind = line.laborPricing.kind;
  return kind === "priced" || kind === "from_price";
}

/**
 * Returns the labor subtotal contribution for one line.
 */
export function lineSubtotalMinor(line: EstimateLineItem): number {
  if (!lineContributesToSubtotal(line)) return 0;
  const pricing = line.laborPricing;
  if (pricing.kind === "priced" || pricing.kind === "from_price") {
    return pricing.total.amountMinor;
  }
  return 0;
}
