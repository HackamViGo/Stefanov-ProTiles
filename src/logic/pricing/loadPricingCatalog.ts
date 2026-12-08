/**
 * @file shared catalog loader (SPEC C1-2, P1-3).
 */

import {
  parsePricingCatalog,
  type PricingCatalog,
} from "../../contracts/pricing/catalogSchema";
import { readContentJson } from "../shared/readContentJson";

const CATALOG_PATH = "content/site/list-of-prices.json";

/**
 * Reads and validates the tariff catalog JSON.
 *
 * @returns Parsed catalog for the price list and calculator.
 */
export function loadPricingCatalog(): PricingCatalog {
  return parsePricingCatalog(readContentJson(CATALOG_PATH));
}
