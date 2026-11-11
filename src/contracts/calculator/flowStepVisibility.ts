/**
 * @file conditional step visibility from prior selections.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, StepDefinition } from "./flow";

/**
 * Whether a step should participate in navigation and pricing for current answers.
 *
 * @param step - Parsed step.
 * @param answers - Current wizard answers.
 * @returns True when the step is active for this path.
 */
export function isStepVisible(
  step: StepDefinition,
  answers: FlowAnswers,
): boolean {
  const when = step.visibleWhen;
  if (when === undefined) {
    return true;
  }
  const selected = answers.selected[when.groupId] ?? [];
  return selected.some((id) => when.optionIds.includes(id));
}

/**
 * Physical step indices that are visible for the current answers.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current wizard answers.
 * @returns Ordered visible step indices.
 */
export function listVisibleStepIndices(
  flow: FlowDefinition,
  answers: FlowAnswers,
): number[] {
  return flow.steps.flatMap((step, index) =>
    isStepVisible(step, answers) ? [index] : [],
  );
}

/**
 * User-facing progress (1-based) among visible steps only.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current wizard answers.
 * @param stepIndex - Physical active step index.
 * @returns Display current and total, or physical index fallback.
 */
export function resolveWizardStepProgress(
  flow: FlowDefinition,
  answers: FlowAnswers,
  stepIndex: number,
): { current: number; total: number } {
  const visible = listVisibleStepIndices(flow, answers);
  const position = visible.indexOf(stepIndex);
  if (position < 0 || visible.length === 0) {
    return { current: stepIndex + 1, total: flow.steps.length };
  }
  return { current: position + 1, total: visible.length };
}

/**
 * Finds the next or previous visible step index from a physical index.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current wizard answers.
 * @param fromIndex - Starting physical index.
 * @param direction - Forward or backward along visible steps.
 * @returns Adjacent visible index, or undefined when none.
 */
export function resolveAdjacentVisibleStepIndex(
  flow: FlowDefinition,
  answers: FlowAnswers,
  fromIndex: number,
  direction: 1 | -1,
): number | undefined {
  const visible = listVisibleStepIndices(flow, answers);
  const position = visible.indexOf(fromIndex);
  if (position < 0) {
    return undefined;
  }
  const nextPosition = position + direction;
  if (nextPosition < 0 || nextPosition >= visible.length) {
    return undefined;
  }
  return visible[nextPosition];
}

/**
 * Removes selections and quantities defined on steps that are not visible.
 *
 * @param flow - Branch flow definition.
 * @param answers - Answers to sanitize in place.
 */
function omitSelectedGroup(
  selected: FlowAnswers["selected"],
  groupId: string,
): FlowAnswers["selected"] {
  return Object.fromEntries(
    Object.entries(selected).filter(([key]) => key !== groupId),
  );
}

function omitQuantitiesForOptions(
  quantities: FlowAnswers["quantities"],
  optionIds: string[],
): FlowAnswers["quantities"] {
  const blocked = new Set(optionIds);
  return Object.fromEntries(
    Object.entries(quantities).filter(([key]) => !blocked.has(key)),
  );
}

function clearHiddenStepAnswers(
  step: StepDefinition,
  answers: FlowAnswers,
): void {
  let selected = answers.selected;
  let quantities = answers.quantities;
  const optionIds: string[] = [];
  for (const group of step.groups) {
    selected = omitSelectedGroup(selected, group.id);
    for (const option of group.options) {
      optionIds.push(option.id);
    }
  }
  quantities = omitQuantitiesForOptions(quantities, optionIds);
  answers.selected = selected;
  answers.quantities = quantities;
  const escape = step.escape;
  if (escape !== undefined) {
    answers.escapes = answers.escapes.filter((id) => id !== escape.id);
  }
}

/**
 * Removes selections and quantities defined on steps that are not visible.
 *
 * @param flow - Branch flow definition.
 * @param answers - Answers to sanitize in place.
 */
export function clearAnswersOnHiddenSteps(
  flow: FlowDefinition,
  answers: FlowAnswers,
): void {
  for (const step of flow.steps) {
    if (isStepVisible(step, answers)) {
      continue;
    }
    clearHiddenStepAnswers(step, answers);
  }
}
