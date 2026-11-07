/**
 * @file flow navigation helpers for estimate step bounds and measures.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, GroupDefinition, OptionDefinition } from "./flow";

/**
 * Whether an escape on a step should end the flow early.
 *
 * @param stepIndex - Step index when the escape matches.
 * @param matches - Whether the escape is active for current answers.
 * @returns Step index to cap at, or undefined.
 */
function capIndexWhenEscape(matches: boolean, stepIndex: number): number | undefined {
  return matches ? stepIndex : undefined;
}

/**
 * Returns the earliest step index forced by a group's selection.
 *
 * @param group - Option group.
 * @param answers - Current answers.
 * @param stepIndex - Index of the step containing the group.
 * @returns Step index to cap at, or undefined.
 */
function capIndexFromGroupSelection(
  group: GroupDefinition,
  answers: FlowAnswers,
  stepIndex: number,
): number | undefined {
  const selected = answers.selected[group.id] ?? [];
  for (const optionId of selected) {
    const option = group.options.find((entry) => entry.id === optionId);
    if (option?.routesToFinal === true) {
      return stepIndex;
    }
  }
  return undefined;
}

/**
 * Applies step-level routing caps to the running minimum last step.
 *
 * @param flow - Parsed flow definition.
 * @param answers - Current answers.
 * @param stepIndex - Step being evaluated.
 * @param currentLast - Current inclusive last step index.
 * @returns Updated last step index.
 */
function applyStepCaps(
  flow: FlowDefinition,
  answers: FlowAnswers,
  stepIndex: number,
  currentLast: number,
): number {
  const step = flow.steps[stepIndex];
  if (step === undefined) {
    return currentLast;
  }

  let last = currentLast;

  const escape = step.escape;
  const escapeMatches =
    escape !== undefined &&
    answers.escapes.includes(escape.id) &&
    escape.effect === "skip_to_final";
  const escapeCap = capIndexWhenEscape(escapeMatches, stepIndex);
  if (escapeCap !== undefined) {
    last = Math.min(last, escapeCap);
  }

  for (const group of step.groups) {
    const groupCap = capIndexFromGroupSelection(group, answers, stepIndex);
    if (groupCap !== undefined) {
      last = Math.min(last, groupCap);
    }
  }

  return last;
}

/**
 * Resolves the last step index to include when routing or skip-to-final applies.
 *
 * @param flow - Parsed flow definition.
 * @param answers - Current answers.
 * @returns Inclusive last step index.
 */
export function resolveLastStepIndex(flow: FlowDefinition, answers: FlowAnswers): number {
  let last = flow.steps.length - 1;
  for (let stepIndex = 0; stepIndex < flow.steps.length; stepIndex += 1) {
    last = applyStepCaps(flow, answers, stepIndex, last);
  }
  return last;
}

/**
 * Reads a single option's measure contribution when valid.
 *
 * @param option - Flow option.
 * @param answers - Current answers.
 * @returns Measure id and value, or undefined.
 */
function measureFromOption(
  option: OptionDefinition,
  answers: FlowAnswers,
): [measureId: string, value: number] | undefined {
  if (option.measureId === undefined) {
    return undefined;
  }
  const value = answers.quantities[option.id];
  if (typeof value !== "number" || value <= 0) {
    return undefined;
  }
  return [option.measureId, value];
}

/**
 * Reads positive measure values keyed by measureId.
 *
 * @param flow - Parsed flow definition.
 * @param answers - Current answers.
 * @returns Measure id to positive quantity.
 */
/**
 * Invokes a visitor for each option in the flow.
 *
 * @param flow - Parsed flow.
 * @param visit - Callback per option.
 */
function forEachFlowOption(
  flow: FlowDefinition,
  visit: (option: OptionDefinition) => void,
): void {
  for (const step of flow.steps) {
    for (const group of step.groups) {
      for (const option of group.options) {
        visit(option);
      }
    }
  }
}

/**
 * Collects measure field values from quantity answers.
 *
 * @param flow - Branch flow definition.
 * @param answers - Wizard answers with quantities.
 * @returns Measure id to positive numeric value.
 */
/**
 * Derives numeric measures referenced by `quantityFrom` options.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current quantities and selections.
 * @returns Measure id to positive number.
 */
export function buildMeasures(
  flow: FlowDefinition,
  answers: FlowAnswers,
): Record<string, number> {
  const measures: Record<string, number> = {};
  forEachFlowOption(flow, (option) => {
    const entry = measureFromOption(option, answers);
    if (entry !== undefined) {
      measures[entry[0]] = entry[1];
    }
  });
  return measures;
}
