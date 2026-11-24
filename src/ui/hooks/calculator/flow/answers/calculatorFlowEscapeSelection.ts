/**
 * @file answer changes for a calculator escape selection.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import { flowStepQuantityOptionIds } from "@/contracts/calculator/groupSelection";
import type { FlowDefinition } from "@/contracts/calculator/flow";

/**
 * Applies an escape selection and clears the skipped Step when appropriate.
 *
 * @param input - Current answers, active Step definition, and escape id.
 * @returns Updated answers.
 */
export function applyCalculatorEscapeSelection(input: {
  answers: FlowAnswers;
  step: FlowDefinition["steps"][number];
  escapeId: string;
}): FlowAnswers {
  const { answers, escapeId, step } = input;
  const escape = step.escape;
  const isActive = answers.escapes.includes(escapeId);
  const escapes = isActive
    ? answers.escapes.filter((id) => id !== escapeId)
    : [...answers.escapes, escapeId];
  if (
    isActive ||
    escape?.id !== escapeId ||
    escape.effect !== "skip_to_final"
  ) {
    return { ...answers, escapes };
  }

  const groupIds = new Set(step.groups.map((group) => group.id));
  const quantityIds = new Set(flowStepQuantityOptionIds(step));
  const selected: FlowAnswers["selected"] = {};
  for (const [groupId, optionIds] of Object.entries(answers.selected)) {
    if (!groupIds.has(groupId)) {
      selected[groupId] = optionIds;
    }
  }
  const quantities: FlowAnswers["quantities"] = {};
  for (const [optionId, value] of Object.entries(answers.quantities)) {
    if (!quantityIds.has(optionId)) {
      quantities[optionId] = value;
    }
  }
  return { ...answers, selected, quantities, escapes };
}
