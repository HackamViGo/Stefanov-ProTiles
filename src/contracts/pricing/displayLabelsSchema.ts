/**
 * @file zod schema for content/site/pricing-display-labels.json.
 */

import { z } from "zod";
import { CATALOG_UNITS } from "./catalogKinds";

const unitsSchema = z.record(z.enum(CATALOG_UNITS), z.string().min(1));

const pricingDisplayLabelsSchema = z
  .object({
    units: unitsSchema,
    catalog: z
      .object({
        prefixFrom: z.string(),
        suffixLabor: z.string(),
        fromOffer: z.string().min(1),
        quotationRequired: z.string().min(1),
        inspectionRequired: z.string().min(1),
        complimentaryLabor: z.string().min(1),
        includedInPackage: z.string().min(1),
        missingPrice: z.string(),
        perUnitSeparator: z.string(),
        quantityTimesSeparator: z.string(),
        quantityEqualsSeparator: z.string(),
      })
      .strict(),
    offerBadges: z
      .object({
        inspection: z.string().min(1),
        quotation: z.string().min(1),
        included: z.string().min(1),
        gift: z.string().min(1),
      })
      .strict(),
  })
  .strict();

/** Wording bundle for units and calculator offer badges. */
export type PricingDisplayLabels = z.infer<typeof pricingDisplayLabelsSchema>;

/**
 * Validates pricing-display-labels.json.
 *
 * @param raw - Parsed pricing-display-labels.json.
 * @returns Validated display labels.
 */
export function parsePricingDisplayLabels(raw: unknown): PricingDisplayLabels {
  return pricingDisplayLabelsSchema.parse(raw);
}
