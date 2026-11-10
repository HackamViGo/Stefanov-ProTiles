/**
 * @file live offer panel estimate for the active branch.
 */

import { useMemo } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "@/contracts/calculator/catalog";
import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import {
  buildLiveEstimateViewModel,
  emptyEstimateViewModel,
} from "./calculatorFlowEstimate";

/**
 * Memoizes the offer panel estimate from coerced answers.
 *
 * @param input - Flow, catalog, and coerced answers for the active branch.
 * @returns Estimate view model for the offer panel.
 */
export function useCalculatorFlowLiveEstimate(input: {
  flowDefinition: FlowDefinition | null;
  currentFlow: FlowViewModel | null;
  catalog: CalculatorCatalog;
  displayLabels: CalculatorDisplayLabels;
  displayAnswers: FlowAnswers;
}): EstimateViewModel {
  return useMemo((): EstimateViewModel => {
    if (input.flowDefinition === null || input.currentFlow === null) {
      return emptyEstimateViewModel();
    }
    return buildLiveEstimateViewModel({
      flowDefinition: input.flowDefinition,
      currentFlow: input.currentFlow,
      catalog: input.catalog,
      displayLabels: input.displayLabels,
      answers: input.displayAnswers,
    });
  }, [
    input.displayAnswers,
    input.catalog,
    input.displayLabels,
    input.currentFlow,
    input.flowDefinition,
  ]);
}
