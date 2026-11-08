/**
 * @file selection with auto-advance for calculator wizard.
 */

import { useCallback } from "react";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

type CurrentStep = FlowViewModel["steps"][number] | null;

/**
 * Wraps base selection with auto-advance scheduling.
 *
 * @param input - Step context and navigation helpers.
 * @returns Selection handler with auto-advance side effects.
 */
export function useCalculatorFlowSelect(input: {
  branchId: BranchId | null;
  currentStep: CurrentStep;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  applySelection: (
    groupId: string,
    optionId: string,
    exclusive: boolean,
  ) => void;
  scheduleAutoAdvance: (
    definition: FlowDefinition,
    step: FlowViewModel["steps"][number],
    groupId: string,
    pickedOptionId: string,
  ) => void;
}): (groupId: string, optionId: string, exclusive: boolean) => void {
  return useCallback(
    (groupId: string, optionId: string, exclusive: boolean) => {
      input.applySelection(groupId, optionId, exclusive);
      if (
        input.currentStep !== null &&
        exclusive &&
        input.currentStep.advance === "auto" &&
        input.branchId !== null
      ) {
        input.scheduleAutoAdvance(
          input.flowDefinitions[input.branchId],
          input.currentStep,
          groupId,
          optionId,
        );
      }
    },
    [input],
  );
}
