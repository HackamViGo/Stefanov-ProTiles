/**
 * @file selection and escape callbacks for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowAnswers } from "../contracts/calculator/answers";
import { useCalculatorFlowQuantity } from "./useCalculatorFlowQuantity";
import type { FlowViewModel } from "../contracts/calculator/viewModels";

type CurrentStep = FlowViewModel["steps"][number] | null;

/**
 * Builds selection, quantity, and escape handlers for the wizard.
 *
 * @param currentStep - Active step view model.
 * @param setAnswers - Answers state updater.
 * @param setQuantityValues - Quantity text field updater.
 * @returns Select, quantity, and escape callbacks.
 */
export function useCalculatorFlowAnswers(
  currentStep: CurrentStep,
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void,
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void,
) {
  const setQuantity = useCalculatorFlowQuantity(
    currentStep,
    setAnswers,
    setQuantityValues,
  );

  const select = useCallback(
    (groupId: string, optionId: string, exclusive: boolean) => {
      setAnswers((prev) => {
        const next = { ...prev, selected: { ...prev.selected } };
        const current = [...(next.selected[groupId] ?? [])];
        if (exclusive) {
          next.selected[groupId] = [optionId];
        } else if (current.includes(optionId)) {
          next.selected[groupId] = current.filter((id) => id !== optionId);
        } else {
          next.selected[groupId] = [...current, optionId];
        }
        return next;
      });
    },
    [setAnswers],
  );

  const triggerEscape = useCallback(
    (escapeId: string) => {
      setAnswers((prev) => {
        const escapes = prev.escapes.includes(escapeId)
          ? prev.escapes.filter((id) => id !== escapeId)
          : [...prev.escapes, escapeId];
        return { ...prev, escapes };
      });
    },
    [setAnswers],
  );

  return { select, setQuantity, triggerEscape };
}
