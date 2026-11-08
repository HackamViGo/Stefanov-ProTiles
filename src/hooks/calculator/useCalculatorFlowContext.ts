/**
 * @file derived wizard context from branch and step index.
 */

import { useMemo } from "react";
import type { BranchId, FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "../../contracts/calculator/catalog";
import type { EstimateViewModel, FlowViewModel } from "../../contracts/calculator/viewModels";
import {
  buildLiveEstimateViewModel,
  emptyEstimateViewModel,
} from "./calculatorFlowEstimate";

/**
 * Resolves flow, step, estimate, and next eligibility for the wizard.
 *
 * @param input - Branch, answers, and catalog inputs.
 * @returns Derived step, estimate, and navigation flags.
 */
export function useCalculatorFlowContext(input: {
  branchId: BranchId | null;
  stepIndex: number;
  isFinal: boolean;
  answers: FlowAnswers;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  flows: Record<BranchId, FlowViewModel>;
  catalog: CalculatorCatalog;
  displayLabels: CalculatorDisplayLabels;
}): {
  flowDefinition: FlowDefinition | null;
  currentFlow: FlowViewModel | null;
  currentStep: FlowViewModel["steps"][number] | null;
  estimate: EstimateViewModel;
  canGoNext: boolean;
} {
  const flowDefinition =
    input.branchId !== null ? input.flowDefinitions[input.branchId] : null;
  const currentFlow =
    input.branchId !== null ? input.flows[input.branchId] : null;
  const currentStep =
    currentFlow !== null && !input.isFinal
      ? (currentFlow.steps[input.stepIndex] ?? null)
      : null;

  const estimate = useMemo((): EstimateViewModel => {
    if (flowDefinition === null || currentFlow === null) {
      return emptyEstimateViewModel();
    }
    return buildLiveEstimateViewModel({
      flowDefinition,
      currentFlow,
      catalog: input.catalog,
      displayLabels: input.displayLabels,
      answers: input.answers,
    });
  }, [
    input.answers,
    input.catalog,
    input.displayLabels,
    currentFlow,
    flowDefinition,
  ]);

  const canGoNext = useMemo(() => {
    if (currentStep === null) {
      return false;
    }
    return currentStep.requiredGroups.every(
      (groupId) => (input.answers.selected[groupId]?.length ?? 0) > 0,
    );
  }, [currentStep, input.answers.selected]);

  return { flowDefinition, currentFlow, currentStep, estimate, canGoNext };
}
