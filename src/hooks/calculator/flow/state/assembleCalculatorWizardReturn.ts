/**
 * @file shapes the public return value of useCalculatorFlowState.
 */

import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import { quantityStrings } from "../derived/calculatorFlowEstimate";
import type { useCalculatorFlowHandlers } from "../handlers/useCalculatorFlowHandlers";

type WizardHandlers = ReturnType<typeof useCalculatorFlowHandlers>;

/**
 * Builds the wizard API object for CalculatorWorkspace.
 *
 * @param input - Primitive state, derived models, and handler bundle.
 * @returns Spread-ready props for CalculatorWorkspace.
 */
export function assembleCalculatorWizardReturn(input: {
  branchId: BranchId | null;
  stepIndex: number;
  isFinal: boolean;
  displayAnswers: FlowAnswers;
  quantityValues: Record<string, string>;
  estimate: EstimateViewModel;
  handlers: WizardHandlers;
  canGoNext: boolean;
  currentStep: FlowViewModel["steps"][number] | null;
  currentFlow: FlowViewModel | null;
  flowDefinition: FlowDefinition | null;
}) {
  return {
    branchId: input.branchId,
    stepIndex: input.stepIndex,
    isFinal: input.isFinal,
    answers: input.displayAnswers,
    quantityValues: {
      ...quantityStrings(input.displayAnswers),
      ...input.quantityValues,
    },
    estimate: input.estimate,
    ...input.handlers,
    canGoNext: input.canGoNext,
    currentStep: input.currentStep,
    currentFlow: input.currentFlow,
    flowDefinition: input.flowDefinition,
  };
}
