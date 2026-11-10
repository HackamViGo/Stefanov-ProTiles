/**
 * @file prompt + nudge wiring for wizard Next.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorWizardStateSetters } from "../state/calculatorFlowTypes";
import { useCalculatorFlowPrompt } from "../navigation/useCalculatorFlowPrompt";
import { useCalculatorFlowNudge } from "../navigation/useCalculatorFlowNudge";

/**
 * Composes nudge blocking and step prompt advance.
 *
 * @param input - Wizard step state and setters.
 * @returns Nudge flags and prompt advance helpers.
 */
export function useCalculatorFlowAdvance(
  input: {
    stepIndex: number;
    canGoNext: boolean;
    flowDefinition: FlowDefinition | null;
    currentStep: FlowViewModel["steps"][number] | null;
    answers: FlowAnswers;
    clearAdvanceTimer: () => void;
  } & Pick<
    CalculatorWizardStateSetters,
    "setAnswers" | "setStepIndex" | "setIsFinal"
  >,
) {
  const nudge = useCalculatorFlowNudge({
    stepIndex: input.stepIndex,
    flowDefinition: input.flowDefinition,
    currentStep: input.currentStep,
    answers: input.answers,
  });
  const prompt = useCalculatorFlowPrompt({
    stepIndex: input.stepIndex,
    canGoNext: input.canGoNext,
    flowDefinition: input.flowDefinition,
    currentStep: input.currentStep,
    answers: input.answers,
    shouldBlockAdvanceForNudge: nudge.shouldBlockAdvanceForNudge,
    setAnswers: input.setAnswers,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
    clearAdvanceTimer: input.clearAdvanceTimer,
  });
  return { ...nudge, ...prompt };
}
