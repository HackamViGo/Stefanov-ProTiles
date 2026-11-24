/**
 * @file pure nudge blocking for wizard Next.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowDefinition,
  StepNudgeGroup,
} from "@/contracts/calculator/flow";
import { isGroupSatisfied } from "@/contracts/calculator/stepGroupSatisfaction";

/**
 * Finds the first nudge target that should block advance once.
 *
 * @param input - Step, nudge list, answers, and consumed ids.
 * @returns Blocking nudge or undefined.
 */
export function findBlockingNudge(input: {
  step: FlowDefinition["steps"][number];
  nudges: StepNudgeGroup[];
  answers: FlowAnswers;
  consumedGroupIds: Record<string, true>;
}): StepNudgeGroup | undefined {
  const escape = input.step.escape;
  if (
    escape?.effect === "skip_to_final" &&
    input.answers.escapes.includes(escape.id)
  ) {
    return undefined;
  }
  for (const nudge of input.nudges) {
    const group = input.step.groups.find((entry) => entry.id === nudge.groupId);
    if (group === undefined) {
      continue;
    }
    if (isGroupSatisfied(group, input.answers)) {
      continue;
    }
    if (input.consumedGroupIds[nudge.groupId] === true) {
      continue;
    }
    return nudge;
  }
  return undefined;
}
