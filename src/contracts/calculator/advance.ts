/**
 * @file step satisfaction and auto-advance rules (SPEC §4.1, §4.5).
 */

import {
  isQuantityOption,
  quantityLimitsForOption,
  resolveQuantityInputIssue,
} from "./answers";
import type { BranchGroup, BranchStep, StepAnswers } from "./types";

function quantityValueValid(
  value: number | undefined,
  option: BranchGroup["options"][number],
): boolean {
  if (value === undefined || value <= 0) {
    return false;
  }
  if (!isQuantityOption(option)) {
    return false;
  }
  return (
    resolveQuantityInputIssue(
      String(value),
      quantityLimitsForOption(option),
    ) === undefined
  );
}

function everyQuantityAnswered(
  group: BranchGroup,
  answers: StepAnswers,
  quantityOptions: BranchGroup["options"],
): boolean {
  const selected = answers.selected[group.id] ?? [];
  return quantityOptions.every((option) => {
    if (!selected.includes(option.id)) {
      return false;
    }
    return quantityValueValid(answers.quantities[option.id], option);
  });
}

/**
 * Whether a group has a valid answer for Continue (SPEC C4.1-5, C4.5-4).
 *
 * @param group - Group definition.
 * @param answers - Draft answers for the step.
 * @returns True when the group counts as satisfied.
 */
export function isGroupSatisfied(
  group: BranchGroup,
  answers: StepAnswers,
): boolean {
  const selected = answers.selected[group.id] ?? [];
  if (answers.escapeId !== undefined) {
    return true;
  }
  if (selected.length === 0) {
    return false;
  }

  const quantityOptions = group.options.filter(isQuantityOption);
  if (quantityOptions.length === 0) {
    return true;
  }

  if (group.requireEveryQuantity === true) {
    return everyQuantityAnswered(group, answers, quantityOptions);
  }

  if (group.mode === "exclusive") {
    const activeId = selected.find((optionId) =>
      quantityOptions.some((option) => option.id === optionId),
    );
    if (activeId !== undefined) {
      const activeOption = quantityOptions.find(
        (option) => option.id === activeId,
      );
      if (activeOption === undefined) {
        return false;
      }
      return quantityValueValid(answers.quantities[activeId], activeOption);
    }
    if (selected.length === 0) {
      return false;
    }
    return true;
  }

  return selected.some((optionId) => {
    const option = quantityOptions.find((entry) => entry.id === optionId);
    return (
      option !== undefined &&
      quantityValueValid(answers.quantities[optionId], option)
    );
  });
}

function stepHasInvalidSelectedQuantity(
  step: BranchStep,
  answers: StepAnswers,
): boolean {
  for (const group of step.groups) {
    for (const optionId of answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option === undefined || !isQuantityOption(option)) {
        continue;
      }
      if (!quantityValueValid(answers.quantities[optionId], option)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Whether every required group on the step is satisfied (SPEC C4.1-5).
 *
 * @param step - Step with requiredGroups list.
 * @param answers - Draft answers.
 * @returns True when Continue or auto-advance may proceed.
 */
export function isStepSatisfied(
  step: BranchStep,
  answers: StepAnswers,
): boolean {
  if (answers.escapeId !== undefined) {
    return true;
  }
  if (stepHasInvalidSelectedQuantity(step, answers)) {
    return false;
  }
  if (step.requiredGroups.length === 0 && step.advance === "manual") {
    return true;
  }
  if (step.requiredGroups.length === 0) {
    return step.groups.some((group) => isGroupSatisfied(group, answers));
  }
  return step.requiredGroups.every((groupId) => {
    const group = step.groups.find((entry) => entry.id === groupId);
    return group !== undefined && isGroupSatisfied(group, answers);
  });
}

/**
 * Finds the first nudge group that should block Continue once (SPEC C4.1-11).
 *
 * @param input - Step, draft answers and already dismissed nudge group ids.
 * @returns Blocking nudge metadata, or undefined when Continue may proceed.
 */
export function findBlockingNudge(input: {
  step: BranchStep;
  answers: StepAnswers;
  dismissedNudgeGroupIds: Record<string, true>;
}): { groupId: string; promptBg: string } | undefined {
  const nudges = input.step.nudgeGroups;
  if (nudges === undefined || nudges.length === 0) {
    return undefined;
  }
  const escape = input.step.escape;
  if (
    escape?.effect === "skip_to_final" &&
    input.answers.escapeId === escape.id
  ) {
    return undefined;
  }
  for (const nudge of nudges) {
    if (input.dismissedNudgeGroupIds[nudge.groupId] === true) {
      continue;
    }
    const group = input.step.groups.find((entry) => entry.id === nudge.groupId);
    if (group === undefined) {
      continue;
    }
    if (isGroupSatisfied(group, input.answers)) {
      continue;
    }
    return nudge;
  }
  return undefined;
}

/**
 * Whether auto-advance should fire after a selection (SPEC C4.1-2).
 *
 * @param step - Active step definition.
 * @param answers - Draft answers after the latest change.
 * @returns True when advance is auto and the step is satisfied.
 */
export function shouldAutoAdvance(
  step: BranchStep,
  answers: StepAnswers,
): boolean {
  return step.advance === "auto" && isStepSatisfied(step, answers);
}
