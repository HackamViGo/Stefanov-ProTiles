/**
 * @file Shared fixtures for contracts/calculator tests.
 */

import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import type { CalculatorCatalog } from "../../../src/contracts/calculator/catalog";
import type {
  CalculatorCatalogItem,
  CalculatorDisplayLabels,
} from "../../../src/contracts/calculator/estimateFlowTypes";
import type {
  FlowDefinition,
  PromptDefinition,
  StepDefinition,
} from "../../../src/contracts/calculator/flow";

export const contractEstimateLabels: CalculatorDisplayLabels = {
  units: {
    m2: "m²",
    linear_m: "л.м.",
    item: "бр.",
    cm: "см",
    fixed: "фиксирана",
    percent: "%",
  },
  badges: {
    inspection: "оглед",
    quotation: "оферта",
    included: "включено",
    gift: "подарък",
  },
  catalog: {
    prefixFrom: "от ",
    suffixLabor: " (труд)",
    fromOffer: "от оферта",
    quotationRequired: "след оглед / оферта",
    inspectionRequired: "оглед",
    complimentaryLabor: "подарък (труд)",
    includedInPackage: "включено в пакета",
    missingPrice: "—",
    perUnitSeparator: " / ",
    quantityTimesSeparator: " × ",
  },
};

export const contractEmptyFinal: FlowDefinition["finalBg"] = {
  titleBg: "final title",
  inquiryCtaBg: "cta",
  offerTitleBg: "offer",
  emptyOfferBg: "empty",
  includedGroupBg: "included",
  afterVisitGroupBg: "after",
  totalLabelBg: "total",
  disclaimerBg: "disc",
  restartBg: "restart",
  eyebrowBg: "eyebrow",
  photosHintBg: "photos",
  priorityOfferBg: "priority",
};

/**
 * Builds a minimal catalog map for contract tests.
 *
 * @param items - Catalog rows for the test map.
 * @param tariffVersion - Tariff label stored on the catalog.
 * @returns Catalog snapshot without stair rules.
 */
export function catalogFromItems(
  items: CalculatorCatalogItem[],
  tariffVersion = "test",
): CalculatorCatalog {
  return {
    tariffVersion,
    itemsByCode: Object.fromEntries(items.map((item) => [item.code, item])),
  };
}

/**
 * Builds a bathroom-shaped flow wrapper for estimate tests.
 *
 * @param steps - Flow steps under test.
 * @returns Flow definition with empty final copy.
 */
export function makeFlow(steps: FlowDefinition["steps"]): FlowDefinition {
  return {
    id: "bathroom",
    titleBg: "title",
    steps,
    finalBg: contractEmptyFinal,
  };
}

/**
 * Builds {@link FlowAnswers} with optional field overrides for contract tests.
 *
 * @param overrides - Partial answers merged onto {@link emptyFlowAnswers}.
 * @returns Flow answers snapshot.
 */
export function flowAnswers(overrides: Partial<FlowAnswers> = {}): FlowAnswers {
  return { ...emptyFlowAnswers(), ...overrides };
}

/**
 * Auto-advance band step with a single exclusive catalog choice.
 *
 * @param optionId - Selected option id.
 * @param catalogCode - Catalog row code on the choice.
 * @param titleBg - Visible title copy.
 * @param measure - Optional area measure metadata on the choice.
 * @returns Step definition for band-style package tests.
 */
export function autoBandChoiceStep(
  optionId: string,
  catalogCode: string,
  titleBg: string,
  measure?: { measureId: string; measureValue: number },
): StepDefinition {
  return {
    id: "band",
    questionBg: "q",
    advance: "auto",
    requiredGroups: [],
    groups: [
      {
        id: "bandChoice",
        mode: "exclusive",
        options: [
          {
            id: optionId,
            kind: "choice",
            catalogCode,
            titleBg,
            ...measure,
          },
        ],
      },
    ],
  };
}

/**
 * Demolition step with an escape that adds an inspection line.
 *
 * @returns Step with quantity option and escape effect.
 */
export function demolitionInspectionEscapeStep(): StepDefinition {
  return {
    id: "demolition",
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "g",
        mode: "multiple",
        options: [
          {
            id: "demolishWalls",
            kind: "quantity",
            catalogCode: "R01",
            unit: "m2",
            titleBg: "Walls",
          },
        ],
      },
    ],
    escape: {
      id: "demolitionUnknown",
      labelBg: "Unknown",
      lineLabelBg: "Needs visit",
      effect: "add_inspection_line",
    },
  };
}

/**
 * Flow step used by cleanEmptyQuantities dual-quantity scenarios.
 *
 * @returns Demolition step with two quantity options in one group.
 */
export function dualQuantityDemolitionStep(): StepDefinition {
  return {
    id: "demolition",
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "g",
        mode: "multiple",
        options: [
          {
            id: "a",
            kind: "quantity",
            titleBg: "A",
            catalogCode: "R01",
            unit: "m2",
          },
          {
            id: "b",
            kind: "quantity",
            titleBg: "B",
            catalogCode: "R02",
            unit: "m2",
          },
        ],
      },
    ],
  };
}

export const contractDemoCatalog = catalogFromItems([
  {
    code: "R01",
    titleBg: "Wall demolition",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 850,
  },
  {
    code: "B06",
    titleBg: "Bathroom package",
    unit: "fixed",
    laborPriceKind: "from_price",
    amountMinor: 150_000,
  },
  {
    code: "B07",
    titleBg: "Large bathroom",
    unit: "fixed",
    laborPriceKind: "quotation_required",
  },
  {
    code: "R05",
    titleBg: "Debris removal",
    unit: "item",
    laborPriceKind: "inspection_required",
  },
  {
    code: "GIFT",
    titleBg: "Silicone labor gift",
    unit: "fixed",
    laborPriceKind: "complimentary_labor",
  },
  {
    code: "INCL",
    titleBg: "Included prep",
    unit: "fixed",
    laborPriceKind: "included_in_package",
  },
  {
    code: "T01",
    titleBg: "Tile lay",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 1800,
  },
  {
    code: "LATE",
    titleBg: "Late step priced",
    unit: "fixed",
    laborPriceKind: "priced",
    amountMinor: 5000,
  },
]);

export const defaultStairBillingRules: NonNullable<
  CalculatorCatalog["stairs"]
> = {
  minimumBillableMetersPerTread: 1,
  shapeSurchargePercent: { straight: 0, curved: 20, spiral: 40 },
};

/**
 * Catalog fixture with P13 stair billing rules attached.
 *
 * @param items - Stair-related catalog rows.
 * @param stairs - Optional P13 billing rules on the catalog.
 * @returns Catalog snapshot including stairs rules.
 */
export function stairCatalog(
  items: CalculatorCatalogItem[],
  stairs: CalculatorCatalog["stairs"] = defaultStairBillingRules,
): CalculatorCatalog {
  const catalog = catalogFromItems(items, "stairs");
  catalog.stairs = stairs;
  return catalog;
}

/**
 * Demolition step with a single R01 quantity option.
 *
 * @param prompt - When set, attaches a step prompt (e.g. debris line).
 * @returns Parsed-compatible step definition.
 */
export function demolitionWallsQuantityStep(
  prompt?: PromptDefinition,
): StepDefinition {
  return {
    id: "demolition",
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "demolitionItems",
        mode: "multiple",
        options: [
          {
            id: "demolishWalls",
            kind: "quantity",
            catalogCode: "R01",
            unit: "m2",
            titleBg: "Walls",
          },
        ],
      },
    ],
    ...(prompt ? { prompt } : {}),
  };
}

/**
 * Tile choice step that multiplies catalog T01 by the `area` measure.
 *
 * @returns Second-step tile group definition.
 */
export function tileChoiceFromAreaStep(): StepDefinition {
  return {
    id: "tile",
    questionBg: "q2",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "tileGroup",
        mode: "exclusive",
        options: [
          {
            id: "tile",
            kind: "choice",
            catalogCode: "T01",
            quantityFrom: "area",
            titleBg: "Tiles",
          },
        ],
      },
    ],
  };
}

/**
 * Later-step priced choice used to assert early final/escape stops billing.
 *
 * @param stepId - Step id in the flow under test.
 * @returns Exclusive group with catalog LATE option.
 */
export function latePricedChoiceStep(stepId: string): StepDefinition {
  return {
    id: stepId,
    questionBg: "q2",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "g2",
        mode: "exclusive",
        options: [
          {
            id: "lateOpt",
            kind: "choice",
            catalogCode: "LATE",
            titleBg: "Late",
          },
        ],
      },
    ],
  };
}

/**
 * Builds a staircase-shaped flow wrapper for P13 billing tests.
 *
 * @param steps - Flow steps under test.
 * @returns Flow definition with shared empty final copy.
 */
export function makeStairsFlow(steps: FlowDefinition["steps"]): FlowDefinition {
  return {
    id: "staircase",
    titleBg: "stairs",
    steps,
    finalBg: contractEmptyFinal,
  };
}
