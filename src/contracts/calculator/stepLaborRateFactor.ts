/**
 * @file labor rate multiplier from laying-pattern (or similar) selections.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";

/**
 * Finds the selected `laborRateFactor` on one step, if any.
 *
 * @param step - Flow step definition.
 * @param answers - Current answers.
 * @returns Labor multiplier (defaults to 1).
 */
export function resolveStepLaborRateFactor(
  step: FlowDefinition["steps"][number],
  answers: FlowAnswers,
): number {
  let factor = 1;
  for (const group of step.groups) {
    for (const optionId of answers.selected[group.id] ?? []) {
      const option = group.options.find((row) => row.id === optionId);
      if (option?.laborRateFactor !== undefined) {
        factor = option.laborRateFactor;
      }
    }
  }
  return factor;
}
