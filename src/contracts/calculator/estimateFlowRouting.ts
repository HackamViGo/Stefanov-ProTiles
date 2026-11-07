/**
 * @file routing helpers for calculator flow navigation.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";

/**
 * Returns step index to stop after when skip_to_final escape fired.
 *
 * @param flow - Flow definition.
 * @param answers - Current answers.
 * @returns Inclusive last step index trigger, or undefined.
 */
export function skipAfterStepIndex(
  flow: FlowDefinition,
  answers: FlowAnswers,
): number | undefined {
  for (let index = 0; index < flow.steps.length; index += 1) {
    const step = flow.steps[index];
    if (step === undefined) {
      continue;
    }
    const escape = step.escape;
    if (escape === undefined) {
      continue;
    }
    if (escape.effect !== "skip_to_final") {
      continue;
    }
    if (!answers.escapes.includes(escape.id)) {
      continue;
    }
    return index;
  }
  return undefined;
}
