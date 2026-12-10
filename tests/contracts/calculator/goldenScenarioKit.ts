/**
 * @file Shared helpers for branch golden scenario tests (C11-3).
 */

import { expect } from "vitest";

import { selectOption, setQuantity } from "@/contracts/calculator/answers";
import {
  buildCatalogIndex,
  stairsPricingRulesFromCatalog,
} from "@/contracts/calculator/catalog";
import { filterVisibleSteps } from "@/contracts/calculator/flow";
import { buildSummaryViewModel } from "@/contracts/calculator/summary";
import type {
  BranchDocument,
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";

/** One expected summary line in a golden scenario table. */
export type GoldenExpectedLine = {
  /** Catalog or escape label text. */
  label: string;
  /** Formatted EUR amount when the row counts. */
  amount?: string;
  /** Badge label when the row does not count. */
  badge?: string;
};

const catalog = loadPricingCatalog();
const index = buildCatalogIndex(catalog);
const stairsRules = stairsPricingRulesFromCatalog(catalog);
const labels = loadPricingDisplayLabels();

/**
 * Empty step answers for golden committed fixtures.
 *
 * @returns Fresh empty step answers.
 */
export function goldenEmptyStep(): StepAnswers {
  return { selected: {}, quantities: {}, measures: {} };
}

/**
 * Resolves one branch step by id for golden answer builders.
 *
 * @param branch Parsed branch document.
 * @param stepId Step id from JSON.
 * @returns Matching step.
 * @throws {Error} When the step id is absent.
 */
export function goldenStepById(
  branch: BranchDocument,
  stepId: string,
): BranchStep {
  const step = branch.steps.find((entry) => entry.id === stepId);
  if (step === undefined) {
    throw new Error(`missing step ${stepId}`);
  }
  return step;
}

/**
 * Selects one exclusive option on a branch step.
 *
 * @param input Branch, step/group/option ids and optional prior answers.
 * @returns Updated step answers.
 * @throws {Error} When the step, group or option is missing.
 */
export function goldenSelectExclusive(input: {
  branch: BranchDocument;
  stepId: string;
  groupId: string;
  optionId: string;
  prev?: StepAnswers;
}): StepAnswers {
  const step = goldenStepById(input.branch, input.stepId);
  const group = step.groups.find((entry) => entry.id === input.groupId);
  const option = group?.options.find((entry) => entry.id === input.optionId);
  if (group === undefined || option === undefined) {
    throw new Error(
      `missing ${input.stepId}/${input.groupId}/${input.optionId}`,
    );
  }
  return selectOption({
    measures: {},
    step,
    group,
    option,
    prev: input.prev ?? goldenEmptyStep(),
  });
}

/**
 * Builds staircase dimension step answers for golden and summary tests.
 *
 * @param branch Parsed staircase branch.
 * @param treadCount Billable tread count.
 * @param treadWidthCm Tread width in centimeters.
 * @param shapeId Stair shape id.
 * @returns Dimensions step answers.
 * @throws {Error} When dimension groups or options are missing.
 */
export function goldenStairDimensionsAnswers(
  branch: BranchDocument,
  treadCount: number,
  treadWidthCm: number,
  shapeId: "straight" | "curved" | "spiral",
): StepAnswers {
  const dimStep = goldenStepById(branch, "dimensions");
  const measuresGroup = dimStep.groups.find((group) => group.id === "measures");
  const shapeGroup = dimStep.groups.find((group) => group.id === "shape");
  if (measuresGroup === undefined || shapeGroup === undefined) {
    throw new Error("missing dimensions groups");
  }
  const treadCountOption = measuresGroup.options.find(
    (option) => option.id === "treadCount",
  );
  const treadWidthOption = measuresGroup.options.find(
    (option) => option.id === "treadWidth",
  );
  const shapeOption = shapeGroup.options.find(
    (option) => option.id === shapeId,
  );
  if (
    treadCountOption === undefined ||
    treadWidthOption === undefined ||
    shapeOption === undefined
  ) {
    throw new Error("missing dimension options");
  }
  const withCount = setQuantity({
    step: dimStep,
    optionId: treadCountOption.id,
    group: measuresGroup,
    value: treadCount,
    prev: goldenEmptyStep(),
  });
  const withWidth = setQuantity({
    step: dimStep,
    optionId: treadWidthOption.id,
    group: measuresGroup,
    value: treadWidthCm,
    prev: withCount,
  });
  return selectOption({
    measures: {},
    step: dimStep,
    group: shapeGroup,
    option: shapeOption,
    prev: withWidth,
  });
}

/**
 * Builds a summary view model for one branch and committed answers.
 *
 * @param branch Parsed branch document.
 * @param committed Committed answers under test.
 * @returns Summary view model from contracts.
 */
export function goldenSummaryView(
  branch: BranchDocument,
  committed: CommittedAnswers,
) {
  return buildSummaryViewModel({
    branch,
    visibleSteps: filterVisibleSteps(branch.steps, committed),
    committed,
    index,
    labels,
    ...(stairsRules !== undefined ? { stairsRules } : {}),
  });
}

/**
 * Normalizes summary lines for golden expectations.
 *
 * @param view Summary view model from {@link goldenSummaryView}.
 * @returns Comparable line shapes.
 */
export function goldenLineExpectations(
  view: ReturnType<typeof buildSummaryViewModel>,
): GoldenExpectedLine[] {
  return view.lines.map((line) => ({
    label: line.label,
    ...(line.amount !== undefined ? { amount: line.amount } : {}),
    ...(line.badge !== undefined ? { badge: line.badge.label } : {}),
  }));
}

/**
 * Asserts one draft golden row against the committed branch answers.
 *
 * @param branch Parsed branch under test.
 * @param scenario Expected lines and total.
 */
export function assertGoldenDraftScenario(
  branch: BranchDocument,
  scenario: {
    committed: CommittedAnswers;
    expectedLines: GoldenExpectedLine[];
    total: string;
  },
): void {
  const view = goldenSummaryView(branch, scenario.committed);
  expect(goldenLineExpectations(view)).toEqual(scenario.expectedLines);
  expect(view.total.value).toBe(scenario.total);
}
