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
  GroupDefinition,
  OptionDefinition,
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

/** Copy fixture for empty-offer / priority-offer final screen tests. */
export const finalOfferMessageCopy = {
  emptyOfferBg: "Изберете опции",
  priorityOfferBg: "Приоритетен преглед",
} as const;

type QuantityOption = OptionDefinition & { kind: "quantity" };

/**
 * Shared tread count/width quantity options for stair billing tests.
 *
 * @returns Base measure options before per-test unit tweaks.
 */
export function stairTreadMeasureQuantityOptions(): [
  QuantityOption,
  QuantityOption,
] {
  return [
    {
      id: "treadCount",
      kind: "quantity",
      titleBg: "Count",
      unit: "item",
      measureId: "treadCount",
    },
    {
      id: "treadWidth",
      kind: "quantity",
      titleBg: "Width",
      measureId: "treadWidth",
    },
  ];
}

/**
 * P13 measures group for stair estimate and satisfaction tests.
 *
 * @param options - Overrides on the base tread options.
 * @param requireEveryQuantity - When set, every selected quantity must be positive.
 * @returns Group definition for tread capture steps.
 */
export function stairTreadMeasuresGroup(options?: {
  widthUnit?: OptionDefinition["unit"];
  widthStep?: number;
  requireEveryQuantity?: boolean;
}): GroupDefinition {
  const [treadCount, treadWidthBase] = stairTreadMeasureQuantityOptions();
  const treadWidth: OptionDefinition = { ...treadWidthBase };
  if (options?.widthUnit) {
    treadWidth.unit = options.widthUnit;
  }
  if (options?.widthStep !== undefined) {
    treadWidth.step = options.widthStep;
  }
  const treadOptions: OptionDefinition[] = [treadCount, treadWidth];
  return {
    id: "measures",
    mode: "multiple",
    ...(options?.requireEveryQuantity ? { requireEveryQuantity: true } : {}),
    options: treadOptions,
  };
}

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

/**
 * Status step with quotation and inspection toggles (estimateFlow totals test).
 *
 * @returns Manual multiple-choice step with B07 and R05 catalog rows.
 */
export function quotationInspectionStatusStep(): StepDefinition {
  return {
    id: "status",
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "g",
        mode: "multiple",
        options: [
          {
            id: "quote",
            kind: "toggle",
            catalogCode: "B07",
            titleBg: "Quote",
          },
          {
            id: "inspect",
            kind: "toggle",
            catalogCode: "R05",
            titleBg: "Inspect",
          },
        ],
      },
    ],
  };
}

/**
 * Perks step with gift and included toggles (non-priced badges).
 *
 * @returns Manual multiple-choice step with GIFT and INCL rows.
 */
export function giftIncludedPerksStep(): StepDefinition {
  return {
    id: "perks",
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "g",
        mode: "multiple",
        options: [
          {
            id: "gift",
            kind: "toggle",
            catalogCode: "GIFT",
            titleBg: "Gift",
          },
          {
            id: "incl",
            kind: "toggle",
            catalogCode: "INCL",
            titleBg: "Incl",
          },
        ],
      },
    ],
  };
}

/**
 * Exclusive choice that jumps to final before later priced steps run.
 *
 * @param stepId - Flow step id.
 * @param groupId - Option group id.
 * @param optionId - routesToFinal choice id.
 * @param advance - Step advance mode.
 * @param questionBg - Step question label (bg).
 * @returns Early-step definition for navigation stop tests.
 */
export function routesToFinalExclusiveStep(
  stepId = "early",
  groupId = "g1",
  optionId = "jump",
  advance: StepDefinition["advance"] = "manual",
  questionBg = "q",
): StepDefinition {
  return {
    id: stepId,
    questionBg,
    advance,
    requiredGroups: [],
    groups: [
      {
        id: groupId,
        mode: "exclusive",
        options: [
          {
            id: optionId,
            kind: "choice",
            titleBg: "Jump",
            routesToFinal: true,
          },
        ],
      },
    ],
  };
}

/**
 * Step with skip_to_final escape (estimate stops before later priced rows).
 *
 * @param stepId - Flow step id.
 * @param groupId - Placeholder exclusive group id.
 * @returns Step carrying skip escape metadata.
 */
export function skipToFinalEscapeFirstStep(
  stepId = "s1",
  groupId = "g1",
): StepDefinition {
  return {
    id: stepId,
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: groupId,
        mode: "exclusive",
        options: [
          {
            id: "only",
            kind: "choice",
            titleBg: "Only",
          },
        ],
      },
    ],
    escape: {
      id: "skip",
      labelBg: "Skip",
      lineLabelBg: "Skipped",
      effect: "skip_to_final",
    },
  };
}

/**
 * Measure-only quantity step feeding quantityFrom on a later tile choice.
 *
 * @param stepId - Flow step id.
 * @param groupId - Measure group id.
 * @param fieldId - Quantity option id.
 * @param measureId - Named measure id (e.g. area).
 * @returns Area capture step for quantityFrom tests.
 */
export function areaMeasureExclusiveStep(
  stepId = "area",
  groupId = "measureGroup",
  fieldId = "areaField",
  measureId = "area",
): StepDefinition {
  return {
    id: stepId,
    questionBg: "q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: groupId,
        mode: "exclusive",
        options: [
          {
            id: fieldId,
            kind: "quantity",
            measureId,
            titleBg: "Area",
          },
        ],
      },
    ],
  };
}

/**
 * Band + tile format steps for P11 baseCatalogCode premium scenarios.
 *
 * @returns Two-step flow fragment (band auto-advance, tile format choice).
 */
export function tilePremiumBandAndFormatSteps(): FlowDefinition["steps"] {
  return [
    {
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
              id: "small",
              kind: "choice",
              catalogCode: "B01",
              titleBg: "Small",
              measureId: "area",
              measureValue: 15,
            },
          ],
        },
      ],
    },
    {
      id: "tiles",
      questionBg: "q2",
      advance: "manual",
      requiredGroups: [],
      groups: [
        {
          id: "tileFormat",
          mode: "exclusive",
          options: [
            {
              id: "format60",
              kind: "choice",
              catalogCode: "T04",
              baseCatalogCode: "T01",
              quantityFrom: "area",
              titleBg: "60×120",
            },
          ],
        },
      ],
    },
  ];
}

/** Catalog rows for {@link tilePremiumBandAndFormatSteps} premium assertions. */
/**
 * Demolition quantity + clearsGroup choice shared by groupSelection tests.
 *
 * @returns Option rows for the demolition multiple group.
 */
export function demolitionClearsGroupOptions(): OptionDefinition[] {
  return [
    {
      id: "demolishWalls",
      kind: "quantity",
      titleBg: "W",
      catalogCode: "R01",
      unit: "m2",
    },
    {
      id: "demolitionNone",
      kind: "choice",
      titleBg: "None",
      clearsGroup: true,
    },
  ];
}

/**
 * Step with multiple demolition picks and a clearsGroup escape option.
 *
 * @returns Demolition step for clearsGroup / omitGroupQuantities tests.
 */
export function clearsGroupDemolitionStep(): StepDefinition {
  return {
    id: "s1",
    questionBg: "Q",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "demolition",
        mode: "multiple",
        options: demolitionClearsGroupOptions(),
      },
    ],
  };
}

/**
 * Developed-area auto-advance step used by estimateFlowNavigation tests.
 *
 * @param mediumMeasure - When set, bandMedium carries catalog measure metadata.
 * @returns Band step plus empty manual demolition placeholder step.
 */
export function developedAreaNavigationSteps(mediumMeasure?: {
  measureId: string;
  measureValue: number;
}): FlowDefinition["steps"] {
  return [
    {
      id: "developedArea",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "developedBand",
          mode: "exclusive",
          options: [
            {
              id: "bandMedium",
              kind: "choice",
              titleBg: "Standard",
              ...(mediumMeasure
                ? {
                    catalogCode: "B06",
                    measureId: mediumMeasure.measureId,
                    measureValue: mediumMeasure.measureValue,
                  }
                : {}),
            },
            {
              id: "bandOther",
              kind: "choice",
              titleBg: "Other",
              catalogCode: "B07",
              routesToFinal: true,
            },
          ],
        },
      ],
    },
    {
      id: "demolition",
      questionBg: "Q2",
      advance: "manual",
      requiredGroups: [],
      groups: [],
    },
  ];
}

/**
 * Answers selecting bandOther on the developed-area navigation fixture.
 *
 * @returns Flow answers with bandOther selected.
 */
export function navigationBandOtherAnswers(): FlowAnswers {
  return flowAnswers({
    selected: { developedBand: ["bandOther"] },
  });
}

export const tilePremiumP11CatalogItems: CalculatorCatalogItem[] = [
  {
    code: "B01",
    titleBg: "Small bath",
    unit: "fixed",
    laborPriceKind: "from_price",
    amountMinor: 125_000,
  },
  {
    code: "T01",
    titleBg: "Standard",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 3200,
  },
  {
    code: "T04",
    titleBg: "60×120",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 3500,
  },
];
