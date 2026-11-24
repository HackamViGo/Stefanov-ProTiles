/**
 * @file selection and escape callbacks for calculator wizard.
 */

import { useCallback } from "react";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { runCalculatorGroupSelect } from "./calculatorFlowSelectAdvance";
import { applyCalculatorEscapeSelection } from "./calculatorFlowEscapeSelection";
import { clearStepQuantityFieldStrings } from "./calculatorFlowClearQuantityFields";
import {
  type CalculatorFlowCurrentStep,
  useCalculatorFlowQuantity,
} from "./useCalculatorFlowQuantity";
import type { CalculatorFlowAnswerState } from "../state/calculatorFlowTypes";
import type { CalculatorAutoAdvancePick } from "../navigation/calculatorAutoAdvanceSchedule";

type FlowAnswersHookInput = CalculatorFlowAnswerState & {
  branchId: BranchId | null;
  answers: FlowAnswers;
  currentStep: CalculatorFlowCurrentStep;
  flowDefinition: FlowDefinition | null;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  scheduleAutoAdvance: (pick: CalculatorAutoAdvancePick) => void;
};

/**
 * Builds selection, quantity, and escape handlers for the wizard.
 *
 * @param input - Step context and answer state setters.
 * @returns Select, quantity, and escape callbacks.
 */
export function useCalculatorFlowAnswers(input: FlowAnswersHookInput) {
  const setQuantity = useCalculatorFlowQuantity(input);

  const select = useCallback(
    (groupId: string, optionId: string, exclusive: boolean) => {
      const flow = input.flowDefinition;
      const step = input.currentStep;
      const branchId = input.branchId;
      if (flow === null || step === null || branchId === null) {
        return;
      }
      runCalculatorGroupSelect({
        branchId,
        currentStep: step,
        flowDefinition: flow,
        flowDefinitions: input.flowDefinitions,
        answers: input.answers,
        groupId,
        optionId,
        exclusive,
        syncPromptAnswers: input.syncPromptAnswers,
        setAnswers: (next) => {
          input.setAnswers(() => next);
        },
        setQuantityValues: input.setQuantityValues,
        scheduleAutoAdvance: input.scheduleAutoAdvance,
      });
    },
    [input],
  );

  const triggerEscape = useCallback(
    (escapeId: string) => {
      const stepIndex = input.currentStep?.index;
      const flowDefinition = input.flowDefinition;
      const step =
        stepIndex === undefined ? undefined : flowDefinition?.steps[stepIndex];
      if (
        stepIndex !== undefined &&
        flowDefinition !== null &&
        step?.escape?.effect === "skip_to_final"
      ) {
        input.setQuantityValues((prev) =>
          clearStepQuantityFieldStrings(flowDefinition, stepIndex, prev),
        );
      }
      if (step === undefined) {
        return;
      }
      input.setAnswers((prev) =>
        applyCalculatorEscapeSelection({
          answers: prev,
          step,
          escapeId,
        }),
      );
    },
    [input],
  );

  return { select, setQuantity, triggerEscape };
}
