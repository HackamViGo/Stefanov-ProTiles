/**
 * @file scroll, focus, and live region on wizard transitions (U13).
 */

import { useEffect } from "react";
import type { BranchId } from "@/contracts/calculator/flow";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import {
  announceCalculatorStepProgress,
  focusCalculatorStepHeading,
  scrollCalculatorWorkspace,
} from "./calculatorFlowStepDom";

/**
 * Runs workspace scroll and step focus when branch, step, or final changes.
 *
 * @param input - Branch id, step index, flow, and announce template.
 */
export function useCalculatorFlowStepEffects(input: {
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

  useEffect(() => {
    scrollCalculatorWorkspace();
    if (input.branchId === null || input.isFinal || stepCount === null) {
      return;
    }
    focusCalculatorStepHeading();
    announceCalculatorStepProgress(
      input.stepProgressAnnounceBg,
      input.stepIndex + 1,
      stepCount,
    );
  }, [
    input.branchId,
    input.stepIndex,
    input.isFinal,
    stepCount,
    input.stepProgressAnnounceBg,
  ]);
}
