/**
 * @file wires step DOM effects from wizard view models.
 */

import type { BranchId } from "@/contracts/calculator/flow";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import { useCalculatorFlowStepEffects } from "./useCalculatorFlowStepEffects";

/**
 * Derives step count and runs scroll, focus, and live-region updates.
 *
 * @param input - Wizard branch, step, and announce copy.
 */
export function useCalculatorWizardStepEffects(input: {
  branchId: BranchId | null;
  stepIndex: number;
  isFinal: boolean;
  currentFlow: FlowViewModel | null;
  stepProgressAnnounceBg: string;
}): void {
  const stepCount =
    input.currentFlow !== null && !input.isFinal
      ? input.currentFlow.stepCount
      : null;

  useCalculatorFlowStepEffects({
    branchId: input.branchId,
    stepIndex: input.stepIndex,
    isFinal: input.isFinal,
    stepCount,
    stepProgressAnnounceBg: input.stepProgressAnnounceBg,
  });
}
