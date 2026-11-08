/**
 * @file selection handlers for calculator wizard.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorWizardStateSetters } from "../state/calculatorFlowTypes";
import { useCalculatorFlowAnswers } from "../answers/useCalculatorFlowAnswers";
import { useCalculatorFlowSelect } from "../answers/useCalculatorFlowSelect";

/**
 * Selection, quantity, and escape handlers for the active step.
 */
/**
 * Selection, quantity, and escape handlers for the active step.
 *
 * @param input - Branch, step, setters, and auto-advance scheduler.
 * @returns Select, quantity, and escape callbacks.
 */
export function useCalculatorFlowHandlersSelection(input: {
  branchId: BranchId | null;
  currentStep: FlowViewModel["steps"][number] | null;
  flowDefinition: FlowDefinition | null;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  setAnswers: CalculatorWizardStateSetters["setAnswers"];
  setQuantityValues: CalculatorWizardStateSetters["setQuantityValues"];
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
  scheduleAutoAdvance: (
    definition: FlowDefinition,
    step: FlowViewModel["steps"][number],
    groupId: string,
    pickedOptionId: string,
  ) => void;
}) {
  const {
    select: applySelection,
    setQuantity,
    triggerEscape,
  } = useCalculatorFlowAnswers({
    currentStep: input.currentStep,
    flowDefinition: input.flowDefinition,
    setAnswers: input.setAnswers,
    setQuantityValues: input.setQuantityValues,
    syncPromptAnswers: input.syncPromptAnswers,
  });

  const select = useCalculatorFlowSelect({
    branchId: input.branchId,
    currentStep: input.currentStep,
    flowDefinitions: input.flowDefinitions,
    applySelection,
    scheduleAutoAdvance: input.scheduleAutoAdvance,
  });

  return { select, setQuantity, triggerEscape };
}
