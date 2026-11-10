/**
 * @file normalized soft-required groups on a step.
 */

import type { FlowDefinition, StepNudgeGroup } from "./flow";

/**
 * Returns nudge targets in wizard order (single `nudgeGroup` or `nudgeGroups`).
 *
 * @param step - Parsed step definition.
 * @returns Ordered nudge targets for the step.
 */
export function resolveStepNudgeGroups(
  step: FlowDefinition["steps"][number],
): StepNudgeGroup[] {
  if (step.nudgeGroups !== undefined && step.nudgeGroups.length > 0) {
    return step.nudgeGroups;
  }
  if (step.nudgeGroup !== undefined) {
    return [step.nudgeGroup];
  }
  return [];
}
