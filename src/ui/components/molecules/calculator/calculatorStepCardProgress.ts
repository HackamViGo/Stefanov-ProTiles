/**
 * @file step progress numbers for the question card.
 */

import type { CalculatorStepCardProps } from "./calculatorStepCardTypes";

/**
 * Resolves visible-step progress or falls back to physical indices.
 *
 * @param props - Calculator step props.
 * @returns Current and total step numbers for the progress bar.
 */
export function resolveCalculatorStepProgress(
  props: Pick<CalculatorStepCardProps, "flow" | "step" | "stepProgress">,
): { current: number; total: number } {
  return {
    current: props.stepProgress?.current ?? props.step.index + 1,
    total: props.stepProgress?.total ?? props.flow.stepCount,
  };
}
