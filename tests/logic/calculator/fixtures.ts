/**
 * @file shared calculator logic test fixtures.
 */

export { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { readFileSync } from "node:fs";
import { expect } from "vitest";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { CalculatorCatalogItem } from "../../../src/contracts/calculator/estimateFlowTypes";
import type { CalculatorCatalog } from "../../../src/contracts/calculator/catalog";
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";
import type { PricingDisplayLabels } from "../../../src/logic/shared/pricingDisplayLabels";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";

export const stubFinalBg: FlowDefinition["finalBg"] = {
  titleBg: "Край",
  inquiryCtaBg: "Запитване",
  offerTitleBg: "Оферта",
  emptyOfferBg: "Празно",
  includedGroupBg: "Включено",
  afterVisitGroupBg: "След оглед",
  totalLabelBg: "Общо",
  disclaimerBg: "Дисклеймър",
  restartBg: "Отначало",
  eyebrowBg: "Етикет",
  photosHintBg: "Прикачи снимки на обекта",
  priorityOfferBg: "Приоритетен преглед",
};

/**
 * Builds a catalog map from fixture items.
 *
 * @param items - Catalog rows.
 * @param tariffVersion - Tariff label for tests.
 * @returns Calculator catalog view model.
 */
export function catalogFromItems(
  items: CalculatorCatalogItem[],
  tariffVersion = "test-tariff",
): CalculatorCatalog {
  const itemsByCode: CalculatorCatalog["itemsByCode"] = {};
  for (const item of items) {
    itemsByCode[item.code] = item;
  }
  return {
    tariffVersion,
    itemsByCode,
  };
}

export const demoCatalogItems: CalculatorCatalogItem[] = [
  {
    code: "R01",
    titleBg: "Къртене стени",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 850,
  },
  {
    code: "B06",
    titleBg: "Пакет баня",
    unit: "fixed",
    laborPriceKind: "from_price",
    amountMinor: 150_000,
  },
  {
    code: "B07",
    titleBg: "Голяма баня",
    unit: "fixed",
    laborPriceKind: "quotation_required",
  },
  {
    code: "R05",
    titleBg: "Извозване",
    unit: "item",
    laborPriceKind: "inspection_required",
  },
  {
    code: "GIFT",
    titleBg: "Подарък",
    unit: "fixed",
    laborPriceKind: "complimentary_labor",
  },
  {
    code: "INCL",
    titleBg: "Включено",
    unit: "fixed",
    laborPriceKind: "included_in_package",
  },
  {
    code: "T01",
    titleBg: "Плочки",
    unit: "m2",
    laborPriceKind: "priced",
    amountMinor: 1800,
  },
];

export const demoCatalog = catalogFromItems(demoCatalogItems);

/**
 * Loads the production pricing JSON and builds the calculator catalog.
 *
 * @returns Catalog built from `content/site/list-of-prices.json`.
 */
export function loadProductionCalculatorCatalog(): CalculatorCatalog {
  const raw = JSON.parse(
    readFileSync("content/site/list-of-prices.json", "utf8"),
  ) as PricingCatalog;
  return buildCalculatorCatalog(raw);
}

/**
 * Reads a calculator branch JSON fixture from disk.
 *
 * @param relPath - Repo-relative path under `content/calculator/`.
 * @returns Parsed JSON value.
 */
export function readCalculatorFlowJson(relPath: string): unknown {
  return JSON.parse(readFileSync(relPath, "utf8"));
}

/** Production catalog snapshot for parseFlow tests against live Data. */
export const liveProductionCatalog = loadProductionCalculatorCatalog();

const stubPricingLabels: PricingDisplayLabels = {
  units: {
    m2: "m²",
    linear_m: "л.м.",
    item: "бр.",
    cm: "см",
    fixed: "фиксирана",
    percent: "%",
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
  sectionLabels: {
    bathroom: "Баня",
    tile: "Плочки",
    preparation: "Подготовка",
    waterproofing: "Хидро",
    detail: "Детайли",
    grout: "Фуги",
    exterior: "Екстериор",
    demolition: "Къртене",
  },
  offerBadges: {
    inspection: "Оглед",
    quotation: "Оферта",
    included: "Включено",
    gift: "Подарък",
  },
};

export const demoCalculatorLabels =
  buildCalculatorDisplayLabels(stubPricingLabels);

type RawFlow = Record<string, unknown>;

/**
 * Second option in exclusive groups (parser rule 9).
 *
 * @param id - Option id.
 * @param titleBg - Visible title copy.
 * @returns Raw choice option.
 */
export function fillerChoice(id: string, titleBg: string) {
  return {
    id,
    kind: "choice" as const,
    titleBg,
    routesToFinal: true,
  };
}

/**
 * Priced catalog choice option for parseFlow raw fixtures.
 *
 * @param id - Option id.
 * @param catalogCode - Catalog row code.
 * @param titleBg - Visible title copy.
 * @returns Raw choice option with catalogCode.
 */
export function catalogChoiceOption(
  id: string,
  catalogCode: string,
  titleBg: string,
) {
  return {
    id,
    kind: "choice" as const,
    catalogCode,
    titleBg,
  };
}

/**
 * Toggle filler with a real catalog row when a choice would be decorative.
 *
 * @param id - Option id.
 * @param titleBg - Visible title copy.
 * @returns Raw toggle option.
 */
export function fillerToggle(id: string, titleBg: string) {
  return {
    id,
    kind: "toggle" as const,
    catalogCode: "INCL",
    titleBg,
  };
}

type RawOption =
  | ReturnType<typeof catalogChoiceOption>
  | ReturnType<typeof fillerChoice>
  | ReturnType<typeof fillerToggle>
  | ReturnType<typeof quantityOption>
  | ReturnType<typeof measureQuantityOption>
  | ReturnType<typeof toggleOption>
  | {
      id: string;
      kind: "choice";
      titleBg: string;
      catalogCode?: string;
      includedInPackage?: boolean;
      quantityFrom?: string;
      routesToFinal?: boolean;
    };

/**
 * Group fixture with exclusive or multiple mode.
 *
 * @param id - Group id.
 * @param options - Raw options (at least two for non-measure groups).
 * @param mode - Group selection mode.
 * @returns Raw group object.
 */
export function optionsGroup(
  id: string,
  options: RawOption[],
  mode: "exclusive" | "multiple" = "exclusive",
) {
  return { id, mode, options };
}

/**
 * Manual-advance step with empty requiredGroups.
 *
 * @param id - Step id.
 * @param questionBg - Question copy.
 * @param groups - Raw groups for the step.
 * @param options - Optional advance, escape, and visibility overrides.
 * @returns Raw step object.
 */
export function manualFlowStep(
  id: string,
  questionBg: string,
  groups: ReturnType<typeof optionsGroup>[],
  options?: FlowStepOptions,
) {
  return flowStep(id, questionBg, groups, options);
}

/**
 * Catalog-backed quantity option for parseFlow raw fixtures.
 *
 * @param id - Option id.
 * @param catalogCode - Catalog row code.
 * @param unit - Quantity unit id.
 * @param titleBg - Visible title copy.
 * @param extra - Optional parser fields (measureId, quantityFrom, …).
 * @returns Raw quantity option.
 */
export function quantityOption(
  id: string,
  catalogCode: string,
  unit: string,
  titleBg: string,
  extra?: Record<string, unknown>,
) {
  return {
    id,
    kind: "quantity" as const,
    catalogCode,
    unit,
    titleBg,
    ...extra,
  };
}

/**
 * Measure-only quantity option (single-option measure groups).
 *
 * @param id - Option id.
 * @param measureId - Measure id referenced by quantityFrom elsewhere.
 * @param titleBg - Visible title copy.
 * @returns Raw quantity option without catalogCode.
 */
export function measureQuantityOption(
  id: string,
  measureId: string,
  titleBg: string,
) {
  return {
    id,
    kind: "quantity" as const,
    measureId,
    titleBg,
  };
}

/**
 * Toggle option bound to a catalog row.
 *
 * @param id - Option id.
 * @param catalogCode - Catalog row code.
 * @param titleBg - Visible title copy.
 * @returns Raw toggle option.
 */
export function toggleOption(id: string, catalogCode: string, titleBg: string) {
  return {
    id,
    kind: "toggle" as const,
    catalogCode,
    titleBg,
  };
}

type FlowStepOptions = {
  advance?: "manual" | "auto";
  requiredGroups?: string[];
  escape?: Record<string, unknown>;
  visibleWhen?: Record<string, unknown>;
};

/**
 * Raw step builder for parseFlow tests (manual advance by default).
 *
 * @param id - Step id.
 * @param questionBg - Question copy.
 * @param groups - Raw option groups.
 * @param options - Advance mode, required groups, escape, visibility gate.
 * @returns Raw step object.
 */
export function flowStep(
  id: string,
  questionBg: string,
  groups: ReturnType<typeof optionsGroup>[],
  options: FlowStepOptions = {},
) {
  return {
    id,
    questionBg,
    advance: options.advance ?? ("manual" as const),
    requiredGroups: options.requiredGroups ?? [],
    groups,
    ...(options.escape !== undefined ? { escape: options.escape } : {}),
    ...(options.visibleWhen !== undefined
      ? { visibleWhen: options.visibleWhen }
      : {}),
  };
}

/**
 * Asserts parseFlow rejects a raw flow with the expected message.
 *
 * @param raw - Raw flow JSON.
 * @param pattern - Error matcher passed to `toThrow`.
 * @param catalog - Catalog snapshot (defaults to {@link demoCatalog}).
 */
export function expectParseFlowRejects(
  raw: RawFlow,
  pattern: RegExp | string,
  catalog: CalculatorCatalog = demoCatalog,
): void {
  expect(() => parseFlow(raw, catalog)).toThrow(pattern);
}

/**
 * Builds minimal valid raw flow JSON for parseFlow tests.
 *
 * @param overrides - Partial flow fields to merge.
 * @returns Minimal raw flow object.
 */
/**
 * Multiple-choice step covering every catalog price kind for price-hint tests.
 *
 * @returns Raw demolition-like step with qty, toggles, and from_price choice.
 */
export function catalogPriceKindsRawStep() {
  return manualFlowStep("catalogKinds", "Q", [
    optionsGroup(
      "g",
      [
        quantityOption("pricedQty", "R01", "m2", "Къртене"),
        toggleOption("quote", "B07", "Оферта"),
        toggleOption("inspect", "R05", "Оглед"),
        toggleOption("gift", "GIFT", "Подарък"),
        toggleOption("incl", "INCL", "Вкл."),
        catalogChoiceOption("from", "B06", "Пакет"),
      ],
      "multiple",
    ),
  ]);
}

/**
 * Demolition + priced late step pair for buildEstimateViewModel bridge tests.
 *
 * @returns Raw steps with skip_to_final escape and exclusive late choice.
 */
export function demolitionEscapeAndLateRawSteps() {
  return [
    manualFlowStep(
      "demolition",
      "Q",
      [
        optionsGroup(
          "g",
          [
            quantityOption("walls", "R01", "m2", "Стени"),
            toggleOption("quote", "B07", "Оферта"),
          ],
          "multiple",
        ),
      ],
      {
        escape: {
          id: "skip",
          labelBg: "Пропусни",
          lineLabelBg: "Пропуснато",
          effect: "skip_to_final",
        },
      },
    ),
    manualFlowStep("late", "Q2", [
      optionsGroup("g2", [
        catalogChoiceOption("lateOpt", "T01", "Късно"),
        fillerChoice("b", "B"),
      ]),
    ]),
  ];
}

/**
 * Minimal bathroom RawFlow for parser unit tests.
 *
 * @param overrides - Partial flow fields merged onto the default stub.
 * @returns RawFlow payload accepted by parseFlow.
 */
export function minimalFlowRaw(overrides: Partial<RawFlow> = {}): RawFlow {
  return {
    id: "bathroom",
    titleBg: "Калкулатор — Баня",
    finalBg: { ...stubFinalBg },
    steps: [
      {
        id: "stepA",
        questionBg: "Въпрос?",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "groupA",
            mode: "exclusive",
            options: [
              {
                id: "optA",
                kind: "choice",
                catalogCode: "B06",
                titleBg: "Избор А",
              },
              fillerChoice("optB", "Избор Б"),
            ],
          },
        ],
      },
    ],
    ...overrides,
  };
}
