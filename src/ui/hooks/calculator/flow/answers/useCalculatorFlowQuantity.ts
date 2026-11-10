/**
 * @file quantity field updates for calculator wizard.
 */

import { useCallback } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { cleanEmptyQuantitySelections } from "@/contracts/calculator/cleanEmptyQuantities";
import { clearsGroupOptionIds } from "@/contracts/calculator/groupSelection";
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

function omitStringKey(
  record: Record<string, string>,
  key: string,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [entryKey, value] of Object.entries(record)) {
    if (entryKey !== key) {
      next[entryKey] = value;
    }
  }
  return next;
}

function omitNumberKey(
  record: Record<string, number>,
  key: string,
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [entryKey, value] of Object.entries(record)) {
    if (entryKey !== key) {
      next[entryKey] = value;
    }
  }
  return next;
}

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
        let next =
          input.flowDefinition !== null
            ? cleanEmptyQuantitySelections(input.flowDefinition, prev, optionId)
            : prev;
        const selected = { ...next.selected };
        for (const group of input.currentStep?.groups ?? []) {
          if (group.options.some((row) => row.id === optionId)) {
            const current = new Set(selected[group.id] ?? []);
            const clearIds =
              input.flowDefinition !== null && input.currentStep !== null
                ? clearsGroupOptionIds(
                    input.flowDefinition,
                    input.currentStep.index,
                    group.id,
                  )
                : [];
            for (const clearId of clearIds) {
              current.delete(clearId);
            }
            current.add(optionId);
            selected[group.id] = [...current];
          }
        }
        if (markSelectedOnly) {
          return input.syncPromptAnswers({ ...next, selected });
        }
        const quantities = { ...next.quantities, [optionId]: parsed };
        next = { ...next, quantities, selected };
        return input.syncPromptAnswers(next);
      });
    },
    [input],
  );
}
