/**
 * @file builds SummaryBoardHookInput for organism markup tests.
 */

import { filterVisibleSteps } from "@/contracts/calculator/flow";
import { createCalculatorStorageAdapter } from "@/contracts/calculator/persistence";
import {
  buildSummaryViewModel,
  type SummaryViewModel,
} from "@/contracts/calculator/summary";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";
import { loadCalculatorBranchPage } from "@/logic/calculator/loadCalculatorBranchPage";
import type { SummaryBoardHookInput } from "@/contracts/calculator/questionBoardViewModel";
import { calculatorCatalogIndex, freshStepAnswers } from "./calculatorFixtures";

const labels = loadPricingDisplayLabels();
const noop = (): void => {};
const storage = createCalculatorStorageAdapter({
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  length: 0,
  clear: () => {},
  key: () => null,
});

function defaultSummary(): SummaryViewModel {
  const loaded = loadCalculatorBranchPage("bathroom");
  const firstStep = loaded.branch.steps[0];
  if (firstStep === undefined) {
    throw new Error("missing bathroom step");
  }
  return buildSummaryViewModel({
    branch: loaded.branch,
    visibleSteps: filterVisibleSteps(loaded.branch.steps, {}),
    committed: {},
    draftStepId: firstStep.id,
    draft: freshStepAnswers(),
    index: calculatorCatalogIndex(),
    labels,
  });
}

/**
 * SummaryBoard props with live step screen defaults.
 *
 * @param overrides - Partial hook input.
 * @returns Props for SummaryBoard.
 */
export function summaryBoardFixture(
  overrides: Partial<SummaryBoardHookInput> & {
    summary?: SummaryViewModel;
    screen?: SummaryBoardHookInput["screen"];
  } = {},
): SummaryBoardHookInput {
  const loaded = loadCalculatorBranchPage("bathroom");
  return {
    branch: loaded.branch,
    summary: overrides.summary ?? defaultSummary(),
    screen: overrides.screen ?? "step",
    storage,
    tariffVersion: loaded.tariffVersion,
    navigateToHub: noop,
    navigateToContacts: noop,
    onRestart: noop,
    ...overrides,
  };
}
