/**
 * @file builds catalog snapshot for calculator contracts.
 */

import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
  StairsPricingRules,
} from "../../contracts/calculator/catalog";
import type { PricingCatalog } from "../pricing/pricingTypes";
import type { PricingDisplayLabels } from "../pricing/pricingDisplayLabels";

type PricingCatalogWithRules = PricingCatalog & {
  pricingRules?: { stairs?: StairsPricingRules };
};

/**
 * Converts pricing catalog to calculator snapshot.
 *
 * @param catalog - Parsed list-of-prices.json.
 * @returns Calculator catalog by code.
 */
export function buildCalculatorCatalog(
  catalog: PricingCatalogWithRules,
): CalculatorCatalog {
  const itemsByCode: CalculatorCatalog["itemsByCode"] = {};
  for (const item of catalog.items) {
    itemsByCode[item.code] = {
      code: item.code,
      titleBg: item.titleBg,
      unit: item.unit,
      laborPriceKind: item.laborPriceKind,
      ...(item.amountMinor !== undefined
        ? { amountMinor: item.amountMinor }
        : {}),
    };
  }
  return {
    tariffVersion: catalog.tariffVersion,
    itemsByCode,
    ...(catalog.pricingRules?.stairs !== undefined
      ? { stairs: catalog.pricingRules.stairs }
      : {}),
  };
}

/**
 * Maps pricing display labels to calculator label shape.
 *
 * @param labels - pricing-display-labels.json view model (`offerBadges` → `badges`).
 * @returns Labels for estimateFlow.
 */
export function buildCalculatorDisplayLabels(
  labels: PricingDisplayLabels,
): CalculatorDisplayLabels {
  return {
    units: labels.units,
    badges: labels.offerBadges,
    catalog: {
      prefixFrom: labels.catalog.prefixFrom,
      suffixLabor: labels.catalog.suffixLabor,
      fromOffer: labels.catalog.fromOffer,
      quotationRequired: labels.catalog.quotationRequired,
      inspectionRequired: labels.catalog.inspectionRequired,
      complimentaryLabor: labels.catalog.complimentaryLabor,
      includedInPackage: labels.catalog.includedInPackage,
      missingPrice: labels.catalog.missingPrice,
      perUnitSeparator: labels.catalog.perUnitSeparator,
    },
  };
}
