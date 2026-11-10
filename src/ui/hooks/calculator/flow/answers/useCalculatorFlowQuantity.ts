/**
 * @file quantity field updates for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { cleanEmptyQuantitySelections } from "@/contracts/calculator/cleanEmptyQuantities";
import { applyQuantityGroupSelection } from "./calculatorFlowExclusiveQuantity";
import { omitNumberKey, omitStringKey } from "./calculatorFlowOmitKeys";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

type CurrentStep = FlowViewModel["steps"][number] | null;

type QuantityHookInput = {
  currentStep: CurrentStep;
  flowDefinition: FlowDefinition | null;
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void;
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
};

/**
 * Returns a quantity change handler for the active step.
 *
 * @param input - Step, flow, setters, and prompt sync helper.
 * @returns Quantity change callback for QuantityCard.
 */
export function useCalculatorFlowQuantity(
  input: QuantityHookInput,
): (optionId: string, value: string | null) => void {
  return useCallback(
    (optionId: string, value: string | null) => {
      if (value === null) {
        input.setQuantityValues((prev) => omitStringKey(prev, optionId));
        input.setAnswers((prev) => {
          const quantities = omitNumberKey(prev.quantities, optionId);
          const selected = { ...prev.selected };
          for (const groupId of Object.keys(selected)) {
            selected[groupId] = (selected[groupId] ?? []).filter(
              (id) => id !== optionId,
            );
          }
          return input.syncPromptAnswers({ ...prev, selected, quantities });
        });
        return;
      }
      input.setQuantityValues((prev) => ({ ...prev, [optionId]: value }));
      const parsed = Number.parseFloat(value);
      const markSelectedOnly = !Number.isFinite(parsed) || parsed <= 0;
      input.setAnswers((prev) => {
        const next =
          input.flowDefinition !== null
            ? cleanEmptyQuantitySelections(input.flowDefinition, prev, optionId)
            : prev;
        const stepIndex = input.currentStep?.index;
        const patch = applyQuantityGroupSelection({
          flowDefinition: input.flowDefinition,
          stepIndex,
          optionId,
          quantities: next.quantities,
          selected: next.selected,
          markSelectedOnly,
          parsed,
        });
        return input.syncPromptAnswers({ ...next, ...patch });
      });
    },
    [input],
  );
}
