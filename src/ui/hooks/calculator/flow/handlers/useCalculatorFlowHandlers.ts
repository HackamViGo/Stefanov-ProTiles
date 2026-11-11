/**
 * @file event handlers composed on top of wizard core state.
 */

import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorWizardStateSetters } from "../state/calculatorFlowTypes";
import { useCalculatorAutoAdvance } from "../navigation/useCalculatorFlowNavigation";
import { useCalculatorFlowBranchNav } from "../navigation/useCalculatorFlowBranchNav";
import { useCalculatorFlowNudgeHandlers } from "./calculatorFlowNudgeHandlers";
import { useCalculatorFlowAnswers } from "../answers/useCalculatorFlowAnswers";
import { useCalculatorFlowAdvance } from "./useCalculatorFlowAdvance";

/**
 * Wires selection, quantity, escape, and navigation handlers.
 *
 * @param input - Wizard state setters and step context.
 * @returns Event handlers for the workspace UI.
 */
export function useCalculatorFlowHandlers(
  input: {
    branchId: BranchId | null;
    stepIndex: number;
    isFinal: boolean;
    canGoNext: boolean;
    flowDefinition: FlowDefinition | null;
    currentStep: FlowViewModel["steps"][number] | null;
    answers: FlowAnswers;
    flowDefinitions: Record<BranchId, FlowDefinition>;
  } & CalculatorWizardStateSetters,
) {
  const { scheduleAutoAdvance, clearAdvanceTimer } = useCalculatorAutoAdvance({
    stepIndex: input.stepIndex,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
  });

  const advance = useCalculatorFlowAdvance({
    stepIndex: input.stepIndex,
    canGoNext: input.canGoNext,
    flowDefinition: input.flowDefinition,
    currentStep: input.currentStep,
    answers: input.answers,
    setAnswers: input.setAnswers,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
    clearAdvanceTimer,
  });

  const { select, setQuantity, triggerEscape } = useCalculatorFlowAnswers({
    branchId: input.branchId,
    answers: input.answers,
    currentStep: input.currentStep,
    flowDefinition: input.flowDefinition,
    flowDefinitions: input.flowDefinitions,
    setAnswers: input.setAnswers,
    setQuantityValues: input.setQuantityValues,
    syncPromptAnswers: advance.syncPromptAnswers,
    scheduleAutoAdvance,
  });

  const nav = useCalculatorFlowBranchNav({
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
    tryAdvance: advance.tryAdvance,
  });

  const nudged = useCalculatorFlowNudgeHandlers({
    clearNudge: advance.clearNudge,
    select,
    setQuantity,
  });

  return {
    select: nudged.select,
    setQuantity: nudged.setQuantity,
    triggerEscape,
    ...nav,
    openPrompt: advance.openPrompt,
    answerPrompt: advance.answerPrompt,
    dismissPrompt: advance.dismissPrompt,
    nudgeGroupId: advance.nudgeGroupId,
    nudgePromptBg: advance.nudgePromptBg,
    attemptedAdvance: advance.attemptedAdvance,
  };
}
