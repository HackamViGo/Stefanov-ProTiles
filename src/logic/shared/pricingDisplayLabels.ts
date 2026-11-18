/**
 * @file view model for pricing-display-labels.json.
 */

import type { PricingSectionId } from "./pricingTypes";

/** Localized strings for catalog rows, estimates, and section headings. */
export type PricingDisplayLabels = {
  /** Unit suffix labels keyed by pricing unit id. */
  units: Record<
    "m2" | "linear_m" | "item" | "cm" | "fixed" | "percent",
    string
  >;
  /** Copy used when rendering the public price list. */
  catalog: {
    prefixFrom: string;
    suffixLabor: string;
    fromOffer: string;
    quotationRequired: string;
    inspectionRequired: string;
    complimentaryLabor: string;
    includedInPackage: string;
    missingPrice: string;
    perUnitSeparator: string;
    quantityTimesSeparator: string;
  };
  /** Section heading per {@link PricingSectionId}. */
  sectionLabels: Record<PricingSectionId, string>;
  /** Calculator offer badge labels. */
  offerBadges: Record<"inspection" | "quotation" | "included" | "gift", string>;
};
