/**
 * @file UI-LOGIC-DATA.md — reads and validates content/pricelist.json.
 */

import { readContentJson } from "../shared/readContentJson";
import type { PricingCatalog } from "./pricingTypes";

/**
 * Loads the approved pricing catalog from Data.
 * {@link readContentJson}
 *
 * @returns Parsed pricing catalog.
 * @throws {Error} When pricelist.json is missing required fields.
 */
export function loadPricingCatalog(): PricingCatalog {
  const raw = readContentJson("content/pricelist.json");
  if (typeof raw !== "object" || raw === null || !("items" in raw)) {
    throw new Error("pricelist.json must contain items");
  }
  return raw as PricingCatalog;
}
