/**
 * @file display labels for catalog formatting (SPEC C10-3).
 */

import {
  parsePricingDisplayLabels,
  type PricingDisplayLabels,
} from "../../contracts/pricing/displayLabelsSchema";
import { readContentJson } from "../shared/readContentJson";

const LABELS_PATH = "content/site/pricing-display-labels.json";

/**
 * Reads and validates pricing-display-labels.json.
 *
 * @returns Parsed pricing display labels.
 */
export function loadPricingDisplayLabels(): PricingDisplayLabels {
  return parsePricingDisplayLabels(readContentJson(LABELS_PATH));
}
