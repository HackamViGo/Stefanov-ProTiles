/**
 * @file maps pure estimate results to calculator UI view models.
 */

import type { FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "../../contracts/calculator/catalog";
import { estimateFlow } from "../../contracts/calculator/estimateFlow";
import { mapEstimateViewModel } from "../../contracts/calculator/mapEstimateViewModel";
import type { EstimateViewModel, FlowViewModel } from "../../contracts/calculator/viewModels";

/**
 * Maps numeric quantities to string values for controlled inputs.
 *
 * @param answers - Wizard answers with quantity map.
 * @returns Option id to display string.
 */
export function quantityStrings(answers: FlowAnswers): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, amount] of Object.entries(answers.quantities)) {
    values[key] = String(amount);
  }
  return values;
}

/**
 * Returns an empty estimate shell before a branch is selected.
 *
 * @returns Estimate view model with no lines.
 */
export function emptyEstimateViewModel(): EstimateViewModel {
  return {
    lines: [],
    afterVisitCount: 0,
    emptyOfferBg: "",
    includedGroupBg: "",
    afterVisitGroupBg: "",
    disclaimerBg: "",
    totalRowLabelBg: "",
    offerTitleBg: "",
  };
}

/**
 * Recomputes the live offer panel from current answers.
 *
 * @param input - Flow, catalog, labels, and answers.
 * @returns Estimate view model for the workspace panel.
 */
export function buildLiveEstimateViewModel(input: {
  flowDefinition: FlowDefinition;
  currentFlow: FlowViewModel;
  catalog: CalculatorCatalog;
  displayLabels: CalculatorDisplayLabels;
  answers: FlowAnswers;
}): EstimateViewModel {
  const pure = estimateFlow(
    input.flowDefinition,
    input.catalog,
    input.displayLabels,
    input.answers,
  );
  return mapEstimateViewModel(pure, input.flowDefinition);
}
