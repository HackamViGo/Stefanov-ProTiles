/**
 * @file builds calculator flow view models with price hints.
 */

import type { FlowDefinition } from "../../contracts/calculator/flow";
import type {
  EstimateViewModel,
  FlowViewModel,
  OptionViewModel,
} from "../../contracts/calculator/viewModels";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "../../contracts/calculator/catalog";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import { estimateFlow } from "../../contracts/calculator/estimateFlow";
import { premiumPerM2Minor } from "../../contracts/calculator/estimateFlowTilePremium";
import { formatMinorEur } from "../../contracts/calculator/formatMinorEur";
import { mapEstimateViewModel } from "../../contracts/calculator/mapEstimateViewModel";
import { formatCatalogLaborPrice } from "../shared/formatCatalogLaborPrice";
import type { CatalogItem } from "../shared/pricingTypes";
import type { PricingDisplayLabels } from "../shared/pricingDisplayLabels";

function catalogItemForCode(
  catalog: CalculatorCatalog,
  code: string,
): CatalogItem | undefined {
  const row = catalog.itemsByCode[code];
  if (row === undefined) {
    return undefined;
  }
  return row as CatalogItem;
}

/**
 * Builds option view models for one group.
 *
 * @param catalog - Catalog snapshot.
 * @param labels - Calculator display labels.
 * @param options - Parsed options.
 * @returns Option view models.
 */
function applyCatalogPricing(
  view: OptionViewModel,
  item: CatalogItem,
  calculatorLabels: CalculatorDisplayLabels,
  pricingLabels: PricingDisplayLabels,
): void {
  const formatted = formatCatalogLaborPrice(item, pricingLabels);
  if (
    item.laborPriceKind === "quotation_required" ||
    item.laborPriceKind === "inspection_required"
  ) {
    const variant =
      item.laborPriceKind === "inspection_required"
        ? "inspection"
        : "quotation";
    view.badge = variant;
    view.badgeLabelBg =
      variant === "inspection"
        ? calculatorLabels.catalog.inspectionRequired
        : calculatorLabels.catalog.quotationRequired;
    return;
  }
  if (item.laborPriceKind === "included_in_package") {
    view.badge = "included";
    view.badgeLabelBg = calculatorLabels.badges.included;
    return;
  }
  if (item.laborPriceKind === "complimentary_labor") {
    view.badge = "gift";
    view.badgeLabelBg = calculatorLabels.catalog.complimentaryLabor;
    return;
  }
  view.priceHintBg = formatted;
}

type PremiumHintInput = {
  view: OptionViewModel;
  catalog: CalculatorCatalog;
  option: FlowDefinition["steps"][number]["groups"][number]["options"][number];
  item: CatalogItem;
  calculatorLabels: CalculatorDisplayLabels;
  pricingLabels: PricingDisplayLabels;
};

function applyPremiumPriceHint(input: PremiumHintInput): void {
  const { view, catalog, option, item, calculatorLabels, pricingLabels } =
    input;
  const perM2 = premiumPerM2Minor(
    catalog,
    option.catalogCode ?? "",
    option.baseCatalogCode ?? "",
  );
  if (perM2 === null) {
    applyCatalogPricing(view, item, calculatorLabels, pricingLabels);
    return;
  }
  view.priceHintBg = `+${formatMinorEur(perM2)}${pricingLabels.catalog.perUnitSeparator}${calculatorLabels.units.m2}`;
}

function buildOptionViewModel(
  option: FlowDefinition["steps"][number]["groups"][number]["options"][number],
  catalog: CalculatorCatalog,
  calculatorLabels: CalculatorDisplayLabels,
  pricingLabels: PricingDisplayLabels,
): OptionViewModel {
  const view: OptionViewModel = {
    id: option.id,
    kind: option.kind,
    titleBg: option.titleBg,
  };
  if (option.descriptionBg !== undefined) {
    view.descriptionBg = option.descriptionBg;
  }
  if (option.step !== undefined) {
    view.step = option.step;
  }
  if (option.routesToFinal === true) {
    view.routesToFinal = true;
  }
  if (option.unit !== undefined) {
    view.unitLabelBg = calculatorLabels.units[option.unit];
  }
  if (option.includedInPackage === true) {
    view.badge = "included";
    view.badgeLabelBg = calculatorLabels.badges.included;
  }
  if (option.catalogCode !== undefined) {
    const item = catalogItemForCode(catalog, option.catalogCode);
    if (item === undefined) {
      return view;
    }
    const isPremiumTile =
      option.baseCatalogCode !== undefined &&
      item.unit === "m2" &&
      item.laborPriceKind === "priced";
    if (option.catalogPriceHint !== "hide") {
      if (isPremiumTile) {
        applyPremiumPriceHint({
          view,
          catalog,
          option,
          item,
          calculatorLabels,
          pricingLabels,
        });
      } else {
        applyCatalogPricing(view, item, calculatorLabels, pricingLabels);
      }
    }
  }
  return view;
}

function buildOptions(
  catalog: CalculatorCatalog,
  calculatorLabels: CalculatorDisplayLabels,
  pricingLabels: PricingDisplayLabels,
  options: FlowDefinition["steps"][number]["groups"][number]["options"],
): OptionViewModel[] {
  return options.map((option) =>
    buildOptionViewModel(option, catalog, calculatorLabels, pricingLabels),
  );
}

/**
 * Builds a flow view model for the workspace.
 *
 * @param flow - Parsed flow.
 * @param catalog - Catalog snapshot.
 * @param calculatorLabels - Calculator display labels.
 * @param pricingLabels - Pricing catalog display labels.
 * @returns Flow view model.
 */
export function buildFlowViewModel(
  flow: FlowDefinition,
  catalog: CalculatorCatalog,
  calculatorLabels: CalculatorDisplayLabels,
  pricingLabels: PricingDisplayLabels,
): FlowViewModel {
  return {
    id: flow.id,
    titleBg: flow.titleBg,
    stepCount: flow.steps.length,
    finalBg: flow.finalBg,
    steps: flow.steps.map((step, index) => ({
      id: step.id,
      questionBg: step.questionBg,
      ...(step.hintBg !== undefined ? { hintBg: step.hintBg } : {}),
      advance: step.advance,
      groups: step.groups.map((group) => ({
        id: group.id,
        ...(group.titleBg !== undefined ? { titleBg: group.titleBg } : {}),
        mode: group.mode,
        options: buildOptions(
          catalog,
          calculatorLabels,
          pricingLabels,
          group.options,
        ),
      })),
      ...(step.escape !== undefined ? { escape: step.escape } : {}),
      ...(step.prompt !== undefined ? { prompt: step.prompt } : {}),
      requiredGroups: step.requiredGroups,
      ...(step.nextHintBg !== undefined ? { nextHintBg: step.nextHintBg } : {}),
      index,
    })),
  };
}

/**
 * Maps a pure estimate to the offer view model.
 *
 * @param flow - Flow definition.
 * @param answers - Current answers.
 * @param catalog - Catalog snapshot.
 * @param labels - Display labels.
 * @returns Estimate view model for panels.
 */
export function buildEstimateViewModel(
  flow: FlowDefinition,
  answers: FlowAnswers,
  catalog: CalculatorCatalog,
  labels: CalculatorDisplayLabels,
): EstimateViewModel {
  const estimate = estimateFlow(flow, catalog, labels, answers);
  return mapEstimateViewModel(estimate, flow);
}
