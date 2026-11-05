/**
 * @file UI-LOGIC-DATA.md — view model for pricing-display-labels.json.
 */

import type { PricingSectionId } from "./pricingTypes";

export type PricingDisplayLabels = {
  units: Record<
    "m2" | "linear_m" | "item" | "fixed" | "percent",
    string
  >;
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
  estimate: {
    prefixFrom: string;
    complimentaryLabor: string;
    includedInPackage: string;
    inspectionRequired: string;
    quotationRequired: string;
  };
  sectionLabels: Record<PricingSectionId, string>;
};
