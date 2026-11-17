/**
 * @file offer badge labels in pricing-display-labels.json.
 */

import { assertNonEmptyString } from "../site/assertContentStrings";
import type { PricingDisplayLabels } from "./pricingDisplayLabels";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";

/**
 * Parses offer badge labels for the calculator.
 *
 * @param raw - Root JSON object.
 * @returns Badge label map.
 */
export function parsePricingOfferBadges(
  raw: unknown,
): PricingDisplayLabels["offerBadges"] {
  assertIsJsonRecord(raw, "pricing-display-labels.json offerBadges");
  const badgeKeys = ["inspection", "quotation", "included", "gift"] as const;
  const offerBadges = {} as PricingDisplayLabels["offerBadges"];
  for (const key of badgeKeys) {
    assertNonEmptyString(
      raw[key],
      `pricing-display-labels.json offerBadges.${key}`,
    );
    offerBadges[key] = raw[key];
  }
  return offerBadges;
}
