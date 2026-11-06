/**
 * @file view model for pricing-display-labels.json.
 */

import type { PricingSectionId } from "./pricingTypes";

/** Localized strings for catalog rows, estimates, and section headings. */
export type PricingDisplayLabels = {
  /** Unit suffix labels keyed by pricing unit id. */
  units: Record<"m2" | "linear_m" | "item" | "fixed" | "percent", string>;
  /** Copy used when rendering the public price list. */
  catalog: {
    prefixFrom: string;
    suffixLabor: string;
    fromOffer: string;
    quotationRequired: string;
    complimentaryLabor: string;
    includedInPackage: string;
    missingPrice: string;
    perUnitSeparator: string;
  };
  /** Copy used when rendering calculator estimates. */
  estimate: {
    prefixFrom: string;
    complimentaryLabor: string;
    includedInPackage: string;
    inspectionRequired: string;
    quotationRequired: string;
  };
  /** Section heading per {@link PricingSectionId}. */
  sectionLabels: Record<PricingSectionId, string>;
};
