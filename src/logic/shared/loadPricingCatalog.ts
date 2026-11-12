/**
 * @file reads and validates content/list-of-prices.json.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePricingCatalog } from "./parsePricingCatalog";
import type { PricingCatalog } from "./pricingTypes";

/**
 * Loads the approved pricing catalog from Data.
 * {@link readContentJson}
 *
 * @returns Parsed pricing catalog.
 * @throws {Error} When list-of-prices.json is missing required fields.
 */
export function loadPricingCatalog(): PricingCatalog {
  return parsePricingCatalog(
    readContentJson("content/site/list-of-prices.json"),
  );
}
