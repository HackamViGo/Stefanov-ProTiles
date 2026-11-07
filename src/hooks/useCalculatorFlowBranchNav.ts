/**
 * @file branch and step navigation actions for calculator wizard.
 */

import { useCallback } from "react";
import type { BranchId, FlowDefinition } from "../contracts/calculator/flow";
import type { FlowAnswers } from "../contracts/calculator/answers";
import { emptyFlowAnswers } from "../contracts/calculator/answers";
import type { CalculatorWizardStateSetters } from "./calculatorFlowTypes";
import { advanceCalculatorStep } from "./useCalculatorFlowNavigation";

function resetWizardProgress(input: CalculatorWizardStateSetters): void {
  input.setStepIndex(() => 0);
  input.setAnswers(() => emptyFlowAnswers());
  input.setQuantityValues(() => ({}));
  input.setIsFinal(false);
}

/**
 * Branch pick, back, next, and restart handlers.
 *
 * @param input - Flow definitions and wizard setters.
 * @returns Branch navigation callbacks.
 */
export function useCalculatorFlowBranchNav(
  input: CalculatorWizardStateSetters & {
    isFinal: boolean;
    stepIndex: number;
    canGoNext: boolean;
    flowDefinition: FlowDefinition | null;
    answers: FlowAnswers;
    clearAdvanceTimer: () => void;
  },
) {
  const chooseBranch = useCallback(
    (branch: BranchId) => {
      input.clearAdvanceTimer();
      input.setBranchId(branch);
      resetWizardProgress(input);
    },
    [input],
  );

  const back = useCallback(() => {
    input.clearAdvanceTimer();
    if (input.isFinal) {
      input.setIsFinal(false);
      return;
    }
    if (input.stepIndex > 0) {
      input.setStepIndex((index) => index - 1);
      return;
    }
    input.setBranchId(null);
  }, [input]);

  const next = useCallback(() => {
    if (!input.canGoNext || input.flowDefinition === null) {
      return;
    }
    advanceCalculatorStep({
      flowDefinition: input.flowDefinition,
      answers: input.answers,
      stepIndex: input.stepIndex,
      setIsFinal: input.setIsFinal,
      setStepIndex: input.setStepIndex,
    });
  }, [input]);

  const restart = useCallback(() => {
    input.clearAdvanceTimer();
    resetWizardProgress(input);
  }, [input]);

  return { chooseBranch, back, next, restart };
}
