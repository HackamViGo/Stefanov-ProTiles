/**
 * @file tile format premium lines (P11): rate delta × band area.
 */

import type { CalculatorCatalog } from "./catalog";
import type { OptionDefinition } from "./flow";
import {
  buildQuantityNote,
  formatPricedLineLabel,
} from "./estimateFlowPriceLabels";
import type {
  CalculatorDisplayLabels,
  EstimateLine,
} from "./estimateFlowTypes";

/** Fallback standard tile rate when T01/T02 differ (minor EUR). */
const TILE_STANDARD_RATE_MINOR = 3200;

/**
 * Resolves the standard tile labor rate from the catalog (T01/T02).
 *
 * @param catalog - Pricing catalog.
 * @returns Per-m² rate in minor units.
 */
export function resolveStandardTileRateMinor(
  catalog: CalculatorCatalog,
): number {
  const t01 = catalog.itemsByCode["T01"]?.amountMinor;
  const t02 = catalog.itemsByCode["T02"]?.amountMinor;
  if (t01 !== undefined && t02 !== undefined && t01 === t02) {
    return t01;
  }
  if (t01 !== undefined) {
    return t01;
  }
  return TILE_STANDARD_RATE_MINOR;
}

/**
 * Per-m² premium in minor units for a catalog row over its base code.
 *
 * @param catalog - Pricing catalog.
 * @param catalogCode - Selected format code.
 * @param baseCatalogCode - Standard rate code (typically T01).
 * @returns Positive delta per m², or null when not premium-priced.
 */
export function premiumPerM2Minor(
  catalog: CalculatorCatalog,
  catalogCode: string,
  baseCatalogCode: string,
): number | null {
  const item = catalog.itemsByCode[catalogCode];
  const base = catalog.itemsByCode[baseCatalogCode];
  if (item?.amountMinor === undefined || base?.amountMinor === undefined) {
    return null;
  }
  if (item.unit !== "m2" || base.unit !== "m2") {
    return null;
  }
  const delta = item.amountMinor - base.amountMinor;
  return delta > 0 ? delta : null;
}

type PremiumLineInput = {
  option: OptionDefinition;
  catalog: CalculatorCatalog;
  labels: CalculatorDisplayLabels;
  measures: Record<string, number>;
  stepIndex: number;
};

function areaMultiplier(
  option: OptionDefinition,
  measures: Record<string, number>,
): number | null {
  if (option.quantityFrom === undefined) {
    return null;
  }
  const area = measures[option.quantityFrom];
  if (area === undefined || area <= 0) {
    return null;
  }
  return area;
}

/**
 * Builds a priced premium line or an inspection line when area is unknown (P12).
 *
 * @param input - Option, catalog, labels, measures, and step index.
 * @returns Estimate line, or null when the option is not selected.
 */
export function materializePremiumCatalogLine(
  input: PremiumLineInput,
): EstimateLine | null {
  const { option, catalog, labels, measures, stepIndex } = input;
  const code = option.catalogCode;
  const baseCode = option.baseCatalogCode;
  if (code === undefined || baseCode === undefined) {
    return null;
  }
  const item = catalog.itemsByCode[code];
  if (item === undefined) {
    return null;
  }
  const multiplier = areaMultiplier(option, measures);
  if (multiplier === null) {
    return {
      id: option.id,
      labelBg: item.titleBg,
      badge: "inspection",
      group: "after",
      priceLabelBg: labels.catalog.inspectionRequired,
      stepIndex,
    };
  }
  const perM2 = premiumPerM2Minor(catalog, code, baseCode);
  if (perM2 === null) {
    return null;
  }
  const amountMinor = Math.round(perM2 * multiplier);
  const noteBg = buildQuantityNote("m2", multiplier, labels.units.m2, {
    labels,
    unitPriceMinor: perM2,
  });
  const priceLineItem = {
    ...item,
    laborPriceKind: "priced" as const,
    unit: "m2" as const,
  };
  return {
    id: option.id,
    labelBg: item.titleBg,
    ...(noteBg !== undefined ? { noteBg } : {}),
    group: "included",
    priceLabelBg: formatPricedLineLabel(priceLineItem, labels, amountMinor),
    amountMinor,
    stepIndex,
  };
}
