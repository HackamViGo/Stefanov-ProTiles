/**
 * @file selection and escape callbacks for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import { cleanEmptyQuantitySelections } from "../../contracts/calculator/cleanEmptyQuantities";
import { useCalculatorFlowQuantity } from "./useCalculatorFlowQuantity";
import type { FlowViewModel } from "../../contracts/calculator/viewModels";

type CurrentStep = FlowViewModel["steps"][number] | null;

/**
 * Builds selection, quantity, and escape handlers for the wizard.
 *
 * @param currentStep - Active step view model.
 * @param setAnswers - Answers state updater.
 * @param setQuantityValues - Quantity text field updater.
 * @returns Select, quantity, and escape callbacks.
 */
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
      input.setAnswers((prev) => {
        let next = { ...prev, selected: { ...prev.selected } };
        const current = [...(next.selected[groupId] ?? [])];
        if (exclusive) {
          next.selected[groupId] = [optionId];
        } else if (current.includes(optionId)) {
          next.selected[groupId] = current.filter((id) => id !== optionId);
        } else {
          next.selected[groupId] = [...current, optionId];
        }
        if (input.flowDefinition !== null) {
          next = cleanEmptyQuantitySelections(
            input.flowDefinition,
            next,
            optionId,
          );
        }
        next = input.syncPromptAnswers(next);
        return next;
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
