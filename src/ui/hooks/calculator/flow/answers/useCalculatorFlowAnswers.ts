/**
 * @file selection and escape callbacks for calculator wizard.
 */

import { useCallback } from "react";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { runCalculatorGroupSelect } from "./calculatorFlowSelectAdvance";
import { useCalculatorFlowQuantity } from "./useCalculatorFlowQuantity";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorAutoAdvancePick } from "../navigation/calculatorAutoAdvanceSchedule";

type CurrentStep = FlowViewModel["steps"][number] | null;

type FlowAnswersHookInput = {
  branchId: BranchId | null;
  answers: FlowAnswers;
  currentStep: CurrentStep;
  flowDefinition: FlowDefinition | null;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void;
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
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
      input.setAnswers((prev) => {
        const escapes = prev.escapes.includes(escapeId)
          ? prev.escapes.filter((id) => id !== escapeId)
          : [...prev.escapes, escapeId];
        return { ...prev, escapes };
      });
    },
    [input],
  );

  return { select, setQuantity, triggerEscape };
}
