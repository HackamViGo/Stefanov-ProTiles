/**
 * @file quantity field updates for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowAnswers } from "../contracts/calculator/answers";
import type { FlowViewModel } from "../contracts/calculator/viewModels";
import { omitNumberKey, omitStringKey } from "./calculatorFlowRecord";

type CurrentStep = FlowViewModel["steps"][number] | null;

/**
 * Returns a quantity change handler for the active step.
 *
 * @param currentStep - Active step view model.
 * @param setAnswers - Answers state updater.
 * @param setQuantityValues - Quantity text field updater.
 * @returns Quantity change callback for QuantityCard.
 */
export function useCalculatorFlowQuantity(
  currentStep: CurrentStep,
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void,
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void,
): (optionId: string, value: string | null) => void {
  return useCallback(
    (optionId: string, value: string | null) => {
      if (value === null) {
        setQuantityValues((prev) => omitStringKey(prev, optionId));
        setAnswers((prev) => {
          const quantities = omitNumberKey(prev.quantities, optionId);
          const selected = { ...prev.selected };
          for (const groupId of Object.keys(selected)) {
            selected[groupId] = (selected[groupId] ?? []).filter(
              (id) => id !== optionId,
            );
          }
          return { ...prev, selected, quantities };
        });
        return;
      }
      setQuantityValues((prev) => ({ ...prev, [optionId]: value }));
      const parsed = Number.parseFloat(value);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        return;
      }
      setAnswers((prev) => {
        const quantities = { ...prev.quantities, [optionId]: parsed };
        const selected = { ...prev.selected };
        for (const group of currentStep?.groups ?? []) {
          if (group.options.some((row) => row.id === optionId)) {
            const current = new Set(selected[group.id] ?? []);
            current.add(optionId);
            selected[group.id] = [...current];
          }
        }
        return { ...prev, quantities, selected };
      });
    },
    [currentStep, setAnswers, setQuantityValues],
  );
}
