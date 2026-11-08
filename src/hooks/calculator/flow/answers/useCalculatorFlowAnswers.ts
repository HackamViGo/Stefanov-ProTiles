/**
 * @file selection and escape callbacks for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { cleanEmptyQuantitySelections } from "@/contracts/calculator/cleanEmptyQuantities";
import {
  applyCalculatorGroupSelect,
  coerceExclusiveGroupSelections,
  findFlowOption,
} from "@/contracts/calculator/groupSelection";
import { clearGroupQuantityFieldStrings } from "./calculatorFlowClearQuantityFields";
import { useCalculatorFlowQuantity } from "./useCalculatorFlowQuantity";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

type CurrentStep = FlowViewModel["steps"][number] | null;

type FlowAnswersHookInput = {
  currentStep: CurrentStep;
  flowDefinition: FlowDefinition | null;
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void;
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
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
      const stepIndex = input.currentStep?.index;
      const flow = input.flowDefinition;
      const picked =
        flow !== null && stepIndex !== undefined
          ? findFlowOption(flow, stepIndex, groupId, optionId)
          : undefined;

      if (
        picked?.clearsGroup === true &&
        flow !== null &&
        stepIndex !== undefined
      ) {
        input.setQuantityValues((prev) =>
          clearGroupQuantityFieldStrings(flow, stepIndex, groupId, prev),
        );
      }

      input.setAnswers((prev) => {
        if (flow === null || stepIndex === undefined) {
          return prev;
        }
        let next = applyCalculatorGroupSelect({
          flow,
          stepIndex,
          groupId,
          optionId,
          exclusive,
          prev,
        });
        next = cleanEmptyQuantitySelections(flow, next, optionId);
        next = coerceExclusiveGroupSelections(flow, next);
        return input.syncPromptAnswers(next);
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
