/**
 * @file prompt + nudge wiring for wizard Next.
 */

import {
  pickCalculatorFlowStepContext,
  type CalculatorFlowAdvanceInput,
} from "../state/calculatorFlowTypes";
import { useCalculatorAdvanceAttempt } from "../navigation/useCalculatorAdvanceAttempt";
import { useCalculatorFlowPrompt } from "../navigation/useCalculatorFlowPrompt";
import { useCalculatorFlowNudge } from "../navigation/useCalculatorFlowNudge";

/**
 * Composes nudge blocking and step prompt advance.
 *
 * @param input - Wizard step state and setters.
 * @returns Nudge flags and prompt advance helpers.
 */
export function useCalculatorFlowAdvance(input: CalculatorFlowAdvanceInput) {
  const advanceAttempt = useCalculatorAdvanceAttempt(input.stepIndex);
  const stepContext = pickCalculatorFlowStepContext(input);
  const nudge = useCalculatorFlowNudge(stepContext);
  const prompt = useCalculatorFlowPrompt({
    ...stepContext,
    shouldBlockAdvanceForNudge: nudge.shouldBlockAdvanceForNudge,
    markAttemptedAdvance: advanceAttempt.markAttemptedAdvance,
    setAnswers: input.setAnswers,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
    clearAdvanceTimer: input.clearAdvanceTimer,
  });
  const clearNudge = () => {
    nudge.clearNudge();
    advanceAttempt.clearAdvanceAttempt();
  };

  return {
    ...prompt,
    nudgeGroupId: nudge.nudgeGroupId,
    nudgePromptBg: nudge.nudgePromptBg,
    attemptedAdvance: advanceAttempt.attemptedAdvance,
    clearNudge,
    shouldBlockAdvanceForNudge: nudge.shouldBlockAdvanceForNudge,
  };
}
