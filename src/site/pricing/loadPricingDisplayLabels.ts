/**
 * @file loads shared pricing display copy from Data.
 */

import { readContentJson } from "../shared/readContentJson";
import type { PricingDisplayLabels } from "./pricingDisplayLabels";
import { parsePricingDisplayLabels } from "./parsePricingDisplayLabels";

let cached: PricingDisplayLabels | undefined;

/**
 * Returns validated pricing display labels (cached after first read).
 * Uses {@link readContentJson} and {@link parsePricingDisplayLabels}.
 *
 * @returns Labels from content/pricing-display-labels.json.
 */
export function loadPricingDisplayLabels(): PricingDisplayLabels {
  if (cached === undefined) {
    cached = parsePricingDisplayLabels(
      readContentJson("content/site/pricing-display-labels.json"),
    );
  }
  return cached;
}
