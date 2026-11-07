/**
 * @file catalog snapshot types for site loaders and estimateFlow.
 */

import type { CalculatorCatalogItem } from "./estimateFlowTypes";

export type { CalculatorDisplayLabels } from "./estimateFlowTypes";

/** Stair-specific rules from list-of-prices.json pricingRules.stairs. */
export type StairsPricingRules = {
  /** Minimum billable tread width in meters. */
  minimumBillableMetersPerTread: number;
  /** Shape surcharge percents. */
  shapeSurchargePercent: {
    straight: number;
    curved: number;
    spiral: number;
  };
};

/** Catalog snapshot built in site layer for estimateFlow. */
export type CalculatorCatalog = {
  /** Tariff version string. */
  tariffVersion: string;
  /** All public items by code. */
  itemsByCode: Record<string, CalculatorCatalogItem>;
  /** Optional stair rules. */
  stairs?: StairsPricingRules;
};
