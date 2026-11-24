/**
 * @file validation state for one calculator option group.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowDefinition,
  GroupDefinition,
} from "@/contracts/calculator/flow";
import { isGroupSatisfied } from "@/contracts/calculator/stepGroupSatisfaction";

/**
 * Resolves the visible validation message for one option group.
 *
 * @param input - Group, step, answers, and current nudge state.
 * @returns Whether to show validation and its optional copy.
 */
export function resolveGroupNudgeUi(input: {
  group: GroupDefinition;
  step: FlowDefinition["steps"][number];
  answers: FlowAnswers;
  nudgeGroupId: string | undefined;
  nudgePromptBg: string | undefined;
  attemptedAdvance: boolean;
}): { showNudge: boolean; nudgePromptBg?: string } {
  if (
    input.nudgeGroupId === input.group.id &&
    input.nudgePromptBg !== undefined
  ) {
    return { showNudge: true, nudgePromptBg: input.nudgePromptBg };
  }
  if (
    input.attemptedAdvance &&
    input.step.requiredGroups.includes(input.group.id) &&
    !isGroupSatisfied(input.group, input.answers)
  ) {
    const hint = input.step.nextHintBg;
    return hint !== undefined
      ? { showNudge: true, nudgePromptBg: hint }
      : { showNudge: true };
  }
  return { showNudge: false };
}
