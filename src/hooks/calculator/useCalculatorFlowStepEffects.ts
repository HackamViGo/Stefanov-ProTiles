/**
 * @file scroll, focus, and live region on wizard transitions (U13).
 */

import { useEffect } from "react";
import type { BranchId } from "@/contracts/calculator/flow";
import {
  announceCalculatorStepProgress,
  focusCalculatorStepHeading,
  scrollCalculatorWorkspace,
} from "./calculatorFlowStepDom";

/**
 * Runs workspace scroll and step focus when branch, step, or final changes.
 *
 * @param input - Branch id, step index, and announce template.
 */
export function useCalculatorFlowStepEffects(input: {
  branchId: BranchId | null;
  stepIndex: number;
  isFinal: boolean;
  stepCount: number | null;
  stepProgressAnnounceBg: string;
}): void {
  useEffect(() => {
    scrollCalculatorWorkspace();
    if (input.branchId === null || input.isFinal || input.stepCount === null) {
      return;
    }
    focusCalculatorStepHeading();
    announceCalculatorStepProgress(
      input.stepProgressAnnounceBg,
      input.stepIndex + 1,
      input.stepCount,
    );
  }, [
    input.branchId,
    input.stepIndex,
    input.isFinal,
    input.stepCount,
    input.stepProgressAnnounceBg,
  ]);
}
