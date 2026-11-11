/**
 * @file branch and step navigation actions for calculator wizard.
 */

import { useCallback } from "react";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { emptyFlowAnswers } from "@/contracts/calculator/answers";
import { retreatCalculatorStep } from "@/ui/hooks/calculator/flow/navigation/useCalculatorFlowNavigation";
import type { CalculatorWizardStateSetters } from "../state/calculatorFlowTypes";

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
    tryAdvance: () => void;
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
    if (input.flowDefinition !== null && input.stepIndex > 0) {
      const result = retreatCalculatorStep({
        flowDefinition: input.flowDefinition,
        answers: input.answers,
        stepIndex: input.stepIndex,
        setStepIndex: input.setStepIndex,
      });
      if (result !== "branch-picker") {
        return;
      }
    }
    input.setBranchId(null);
  }, [input]);

  const next = useCallback(() => {
    input.tryAdvance();
  }, [input]);

  const restart = useCallback(() => {
    input.clearAdvanceTimer();
    resetWizardProgress(input);
  }, [input]);

  return { chooseBranch, back, next, restart };
}
