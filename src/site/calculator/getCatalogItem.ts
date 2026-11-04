/**
 * @file UI-LOGIC-DATA.md — catalog row lookup for calculator estimates.
 */

import type {
  CalculatorCatalogItem,
  CalculatorCatalogSnapshot,
} from "./calculatorTypes";

/**
 * Finds a catalog row by code or throws when missing.
 */
export function getCatalogItemOrThrow(
  catalog: CalculatorCatalogSnapshot,
  code: string,
): CalculatorCatalogItem {
  const item = catalog.items.find((row) => row.code === code);
  if (!item) {
    throw new Error(`Missing catalog item ${code}`);
  }
  return item;
}
