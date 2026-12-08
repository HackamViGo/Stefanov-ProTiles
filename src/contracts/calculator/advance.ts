/**
 * @file step satisfaction and auto-advance rules (SPEC §4.1, §4.5).
 */

import { isQuantityOption, resolveQuantityInputIssue } from "./answers";
import type { BranchGroup, BranchStep, StepAnswers } from "./types";

function quantityValueValid(
  value: number | undefined,
  group: BranchGroup,
): boolean {
  if (value === undefined || value <= 0) {
    return false;
  }
  return resolveQuantityInputIssue(String(value), group) === undefined;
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
    return quantityValueValid(answers.quantities[option.id], group);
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
      return quantityValueValid(answers.quantities[activeId], group);
    }
    if (selected.length === 0) {
      return false;
    }
    return true;
  }

  return selected.some((optionId) =>
    quantityValueValid(answers.quantities[optionId], group),
  );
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
