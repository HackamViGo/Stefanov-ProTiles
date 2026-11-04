/**
 * @file UI-LOGIC-DATA.md — reads and validates content/pricing-catalog.json.
 */

import { readContentJson } from "../shared/readContentJson";
import type { PricingCatalog } from "./pricingTypes";

/**
 * Loads the approved pricing catalog from Data.
 * {@link readContentJson}
 *
 * @returns Parsed pricing catalog.
 * @throws {Error} When pricing-catalog.json is missing required fields.
 */
export function loadPricingCatalog(): PricingCatalog {
  const raw = readContentJson("content/pricing-catalog.json");
  if (typeof raw !== "object" || raw === null || !("items" in raw)) {
    throw new Error("pricing-catalog.json must contain items");
  }
  return raw as PricingCatalog;
}
