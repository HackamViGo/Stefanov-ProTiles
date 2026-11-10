/**
 * @file derived wizard context from branch and step index.
 */

import { useMemo } from "react";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { coerceExclusiveGroupSelections } from "@/contracts/calculator/groupSelection";
import { isGroupSatisfied } from "@/contracts/calculator/stepGroupSatisfaction";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "@/contracts/calculator/catalog";
import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import { useCalculatorFlowLiveEstimate } from "./useCalculatorFlowLiveEstimate";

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
  displayAnswers: FlowAnswers;
} {
  const flowDefinition =
    input.branchId !== null ? input.flowDefinitions[input.branchId] : null;
  const displayAnswers = useMemo(
    () =>
      flowDefinition !== null
        ? coerceExclusiveGroupSelections(flowDefinition, input.answers)
        : input.answers,
    [flowDefinition, input.answers],
  );
  const currentFlow =
    input.branchId !== null ? input.flows[input.branchId] : null;
  const currentStep =
    currentFlow !== null && !input.isFinal
      ? (currentFlow.steps[input.stepIndex] ?? null)
      : null;

  const estimate = useCalculatorFlowLiveEstimate({
    flowDefinition,
    currentFlow,
    catalog: input.catalog,
    displayLabels: input.displayLabels,
    displayAnswers,
  });
  const canGoNext = useMemo(() => {
    if (currentStep === null || flowDefinition === null) {
      return false;
    }
    const stepDef = flowDefinition.steps[currentStep.index];
    if (stepDef === undefined) {
      return false;
    }
    return stepDef.requiredGroups.every((groupId) => {
      const group = stepDef.groups.find((entry) => entry.id === groupId);
      return group !== undefined && isGroupSatisfied(group, displayAnswers);
    });
  }, [currentStep, displayAnswers, flowDefinition]);

  return {
    flowDefinition,
    currentFlow,
    currentStep,
    estimate,
    canGoNext,
    displayAnswers,
  };
}
