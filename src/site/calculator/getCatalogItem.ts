/**
 * @file catalog row lookup for calculator estimates.
 */

import type {
  CalculatorCatalogItem,
  CalculatorCatalogSnapshot,
} from "./calculatorTypes";

/**
 * Finds a catalog row by code or throws when missing.
 *
 * @param catalog - Tariff snapshot to search.
 * @param code - Catalog item code.
 * @returns Matching catalog row.
 * @throws {Error} When no row exists for the code.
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
