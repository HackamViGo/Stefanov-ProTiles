/**
 * @file catalog-backed offer line materialization (O2).
 */

import type { FlowAnswers } from "./answers";
import type { OptionDefinition } from "./flow";
import { formatMinorEur } from "./formatMinorEur";
import type {
  CalculatorCatalogItem,
  CalculatorDisplayLabels,
  CatalogLaborPriceKind,
  EstimateLine,
} from "./estimateFlowTypes";
import type { CalculatorBadge } from "./viewModels";

type LineDraftInput = {
  id: string;
  labelBg: string;
  noteBg?: string;
};

/**
 * Whether a labor kind contributes to the total (O3).
 */
function kindCountsInTotal(kind: CatalogLaborPriceKind): boolean {
  return kind === "priced" || kind === "from_price";
}

/**
 * Maps catalog labor kind to offer badge (O2).
 */
function badgeForKind(kind: CatalogLaborPriceKind): CalculatorBadge | undefined {
  switch (kind) {
    case "inspection_required":
      return "inspection";
    case "quotation_required":
      return "quotation";
    case "included_in_package":
      return "included";
    case "complimentary_labor":
      return "gift";
    default:
      return undefined;
  }
}

/**
 * Resolves quantity multiplier for a catalog-backed option.
 *
 * @param option - Flow option definition.
 * @param item - Matching catalog row.
 * @param answers - Wizard quantities and selections.
 * @param measures - Measure fields from earlier steps.
 * @returns Positive multiplier or null when the line cannot count.
 */
export function resolveMultiplier(
  option: OptionDefinition,
  item: CalculatorCatalogItem,
  answers: FlowAnswers,
  measures: Record<string, number>,
): number | null {
  if (item.unit === "fixed") {
    return 1;
  }
  if (option.kind === "quantity") {
    const quantity = answers.quantities[option.id];
    return quantity !== undefined && quantity > 0 ? quantity : null;
  }
  if (option.quantityFrom !== undefined) {
    const measure = measures[option.quantityFrom];
    return measure !== undefined && measure > 0 ? measure : null;
  }
  if (!kindCountsInTotal(item.laborPriceKind)) {
    return 1;
  }
  return null;
}

function pricedLineLabel(
  item: CalculatorCatalogItem,
  labels: CalculatorDisplayLabels,
  amountMinor: number,
): string {
  if (item.laborPriceKind === "from_price") {
    if (item.unit === "fixed") {
      return `${labels.catalog.prefixFrom}${formatMinorEur(amountMinor)}${labels.catalog.suffixLabor}`;
    }
    return `${labels.catalog.prefixFrom}${formatMinorEur(amountMinor)}${labels.catalog.perUnitSeparator}${labels.units[item.unit]}`;
  }
  const unitSuffix =
    item.unit === "fixed"
      ? ""
      : `${labels.catalog.perUnitSeparator}${labels.units[item.unit]}`;
  return `${formatMinorEur(amountMinor)}${unitSuffix}`;
}

function badgePricedLine(
  draft: LineDraftInput,
  badge: CalculatorBadge,
  labels: CalculatorDisplayLabels,
): { line: Omit<EstimateLine, "stepIndex"> } {
  const priceByBadge: Record<CalculatorBadge, string> = {
    quotation: labels.catalog.quotationRequired,
    inspection: labels.catalog.inspectionRequired,
    included: labels.catalog.includedInPackage,
    gift: labels.catalog.complimentaryLabor,
  };
  const group =
    badge === "inspection" || badge === "quotation" ? "after" : "included";
  return {
    line: {
      ...draft,
      badge,
      group,
      priceLabelBg: priceByBadge[badge],
    },
  };
}

function materializeCatalogOverrideLine(
  draft: LineDraftInput,
  item: CalculatorCatalogItem,
  multiplier: number,
  badge: CalculatorBadge | undefined,
): { line: Omit<EstimateLine, "stepIndex">; amountMinor?: number } {
  const amountMinor =
    kindCountsInTotal(item.laborPriceKind) && item.amountMinor !== undefined
      ? item.amountMinor
      : undefined;
  const afterKind =
    badge === "inspection" || badge === "quotation"
      ? ("after" as const)
      : ("included" as const);
  return {
    line: {
      ...draft,
      priceLabelBg: item.laborPriceCatalogBg ?? "",
      group: afterKind,
      ...(badge !== undefined ? { badge } : {}),
    },
    ...(amountMinor !== undefined
      ? { amountMinor: Math.round(amountMinor * multiplier) }
      : {}),
  };
}

function materializePricedAmountLine(
  draft: LineDraftInput,
  item: CalculatorCatalogItem,
  labels: CalculatorDisplayLabels,
  multiplier: number,
): { line: Omit<EstimateLine, "stepIndex">; amountMinor?: number } {
  if (item.amountMinor === undefined) {
    return {
      line: {
        ...draft,
        group: "included",
        priceLabelBg: labels.catalog.missingPrice,
      },
    };
  }
  const factor = item.unit === "fixed" ? 1 : multiplier;
  const resolvedAmount = Math.round(item.amountMinor * factor);
  return {
    line: {
      ...draft,
      group: "included",
      priceLabelBg: pricedLineLabel(item, labels, resolvedAmount),
    },
    ...(kindCountsInTotal(item.laborPriceKind) && factor > 0
      ? { amountMinor: resolvedAmount }
      : {}),
  };
}

/**
 * Builds one catalog line with labels (O2, O10).
 *
 * @param draft - Stable line id and Bulgarian labels.
 * @param item - Catalog row driving price and badge.
 * @param labels - Display labels for formatted prices.
 * @param multiplier - Units or measure factor.
 * @returns Renderable line and optional minor amount.
 */
export function materializeCatalogLine(
  draft: LineDraftInput,
  item: CalculatorCatalogItem,
  labels: CalculatorDisplayLabels,
  multiplier: number,
): { line: Omit<EstimateLine, "stepIndex">; amountMinor?: number } {
  const badge = badgeForKind(item.laborPriceKind);
  if (item.laborPriceCatalogBg !== undefined) {
    return materializeCatalogOverrideLine(draft, item, multiplier, badge);
  }
  if (badge !== undefined) {
    return badgePricedLine(draft, badge, labels);
  }
  return materializePricedAmountLine(draft, item, labels, multiplier);
}

/**
 * Quantity note for a catalog line when multiplier is positive.
 *
 * @param unit - Catalog unit enum.
 * @param multiplier - Applied quantity factor.
 * @param unitLabel - Localized unit suffix.
 * @returns Note such as "× 12 m²" or undefined.
 */
export function buildQuantityNote(
  unit: CalculatorCatalogItem["unit"],
  multiplier: number,
  unitLabel: string,
): string | undefined {
  if (unit === "fixed" || multiplier <= 0) {
    return undefined;
  }
  return `${String(multiplier)} ${unitLabel}`;
}
