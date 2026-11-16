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

/** Active wizard step, or null before a branch is chosen. */
export type CalculatorFlowCurrentStep = FlowViewModel["steps"][number] | null;

/** Shared answer and quantity state setters used by flow answer hooks. */
export type CalculatorFlowAnswerState = {
  /** Replaces calculator answers from a previous-state updater. */
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  /** Replaces quantity draft strings from a previous-state updater. */
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void;
  /** Syncs prompt answers after a selection or quantity change. */
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
};

type QuantityHookInput = CalculatorFlowAnswerState & {
  currentStep: CalculatorFlowCurrentStep;
  flowDefinition: FlowDefinition | null;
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
