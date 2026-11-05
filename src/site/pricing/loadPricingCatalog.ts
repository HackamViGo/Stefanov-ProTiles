/**
 * @file UI-LOGIC-DATA.md — reads and validates content/list-of-prices.json.
 */

import { readContentJson } from "../shared/readContentJson";
import type { PricingCatalog } from "./pricingTypes";

/**
 * Loads the approved pricing catalog from Data.
 * {@link readContentJson}
 *
 * @returns Parsed pricing catalog.
 * @throws {Error} When list-of-prices.json is missing required fields.
 */
export function loadPricingCatalog(): PricingCatalog {
  const raw = readContentJson("content/list-of-prices.json");
  if (typeof raw !== "object" || raw === null || !("items" in raw)) {
    throw new Error("list-of-prices.json must contain items");
  }
  return raw as PricingCatalog;
}
