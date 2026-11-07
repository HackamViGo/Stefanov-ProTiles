/**
 * @file event handlers composed on top of wizard core state.
 */

import type { BranchId, FlowDefinition } from "../contracts/calculator/flow";
import type { FlowAnswers } from "../contracts/calculator/answers";
import type { FlowViewModel } from "../contracts/calculator/viewModels";
import type { CalculatorWizardStateSetters } from "./calculatorFlowTypes";
import { useCalculatorAutoAdvance } from "./useCalculatorFlowNavigation";
import { useCalculatorFlowAnswers } from "./useCalculatorFlowAnswers";
import { useCalculatorFlowBranchNav } from "./useCalculatorFlowBranchNav";
import { useCalculatorFlowSelect } from "./useCalculatorFlowSelect";

/**
 * Wires selection, quantity, escape, and navigation handlers.
 *
 * @param input - Wizard state setters and step context.
 * @returns Event handlers for the workspace UI.
 */
export function useCalculatorFlowHandlers(input: {
  branchId: BranchId | null;
  stepIndex: number;
  isFinal: boolean;
  canGoNext: boolean;
  flowDefinition: FlowDefinition | null;
  currentStep: FlowViewModel["steps"][number] | null;
  answers: FlowAnswers;
  flowDefinitions: Record<BranchId, FlowDefinition>;
} & CalculatorWizardStateSetters) {
  const { scheduleAutoAdvance, clearAdvanceTimer } = useCalculatorAutoAdvance({
    answers: input.answers,
    stepIndex: input.stepIndex,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
  });

  const { select: applySelection, setQuantity, triggerEscape } =
    useCalculatorFlowAnswers(
      input.currentStep,
      input.setAnswers,
      input.setQuantityValues,
    );

  const select = useCalculatorFlowSelect({
    branchId: input.branchId,
    currentStep: input.currentStep,
    flowDefinitions: input.flowDefinitions,
    applySelection,
    scheduleAutoAdvance,
  });

  const { chooseBranch, back, next, restart } = useCalculatorFlowBranchNav({
    isFinal: input.isFinal,
    stepIndex: input.stepIndex,
    canGoNext: input.canGoNext,
    flowDefinition: input.flowDefinition,
    answers: input.answers,
    setBranchId: input.setBranchId,
    setStepIndex: input.setStepIndex,
    setAnswers: input.setAnswers,
    setQuantityValues: input.setQuantityValues,
    setIsFinal: input.setIsFinal,
    clearAdvanceTimer,
  });

  return { select, setQuantity, triggerEscape, chooseBranch, back, next, restart };
}
