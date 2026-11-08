/**
 * @file resolves active calculator step for rendering.
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { CalculatorPageViewModel } from "../../contracts/calculatorPage";
import type { FlowViewModel } from "../../contracts/calculator/viewModels";

/** Active branch step ready for the question layout. */
export type StepScreen = {
  /** Parsed flow view model for the branch. */
  flow: FlowViewModel;
  /** Current step within the flow. */
  step: FlowViewModel["steps"][number];
};

/**
 * Resolves the active question step when not on picker or final.
 *
 * @param branchId - Selected branch, if any.
 * @param flows - All branch view models from Logic.
 * @param currentStep - Step from wizard state.
 * @param isFinal - Whether the user reached the final screen.
 * @returns Active step screen or null on picker/final.
 */
export function resolveStepScreen(
  branchId: BranchId | null,
  flows: CalculatorPageViewModel["flows"],
  currentStep: StepScreen["step"] | null,
  isFinal: boolean,
): StepScreen | null {
  if (branchId === null || currentStep === null || isFinal) {
    return null;
  }
  return { flow: flows[branchId], step: currentStep };
}
