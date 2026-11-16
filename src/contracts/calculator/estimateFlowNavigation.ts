/**
 * @file flow navigation helpers for estimate step bounds and measures.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, GroupDefinition, OptionDefinition } from "./flow";
import {
  isStepVisible,
  resolveAdjacentVisibleStepIndex,
} from "./flowStepVisibility";

/**
 * Whether an escape on a step should end the flow early.
 *
 * @param stepIndex - Step index when the escape matches.
 * @param matches - Whether the escape is active for current answers.
 * @returns Step index to cap at, or undefined.
 */
function capIndexWhenEscape(
  matches: boolean,
  stepIndex: number,
): number | undefined {
  return matches ? stepIndex : undefined;
}

/**
 * Visits each group on each defined step; stops when the visitor returns true.
 *
 * @param flow - Branch flow definition.
 * @param visit - Callback per group; return true to stop.
 * @returns True when a visitor requested an early stop.
 */
export function findInFlowStepGroups(
  flow: FlowDefinition,
  visit: (group: GroupDefinition, stepIndex: number) => boolean,
): boolean {
  for (let stepIndex = 0; stepIndex < flow.steps.length; stepIndex += 1) {
    const step = flow.steps[stepIndex];
    if (step === undefined) {
      continue;
    }
    for (const group of step.groups) {
      if (visit(group, stepIndex)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Whether any selected option on the flow requests jump to final.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current wizard answers.
 * @returns True when `routesToFinal` is active on a selected option.
 */
export function selectionRequestsFinal(
  flow: FlowDefinition,
  answers: FlowAnswers,
): boolean {
  return findInFlowStepGroups(flow, (group, stepIndex) => {
    return capIndexFromGroupSelection(group, answers, stepIndex) !== undefined;
  });
}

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
export function resolveLastStepIndex(
  flow: FlowDefinition,
  answers: FlowAnswers,
): number {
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
function measureFromQuantityOption(
  option: OptionDefinition,
  answers: FlowAnswers,
): [measureId: string, value: number] | undefined {
  if (option.measureId === undefined) {
    return undefined;
  }
  let value = answers.quantities[option.id];
  if (typeof value !== "number" || value <= 0) {
    return undefined;
  }
  if (option.unit === "cm") {
    value /= 100;
  }
  return [option.measureId, value];
}

function measureBlockedByStepEscape(
  step: FlowDefinition["steps"][number],
  answers: FlowAnswers,
): boolean {
  const escape = step.escape;
  if (escape === undefined || escape.effect !== "add_inspection_line") {
    return false;
  }
  return answers.escapes.includes(escape.id);
}

function measureFromSelectedChoice(
  step: FlowDefinition["steps"][number],
  group: GroupDefinition,
  option: OptionDefinition,
  answers: FlowAnswers,
): [measureId: string, value: number] | undefined {
  if (option.measureId === undefined || option.measureValue === undefined) {
    return undefined;
  }
  if (option.kind !== "choice") {
    return undefined;
  }
  const selected = answers.selected[group.id] ?? [];
  if (!selected.includes(option.id)) {
    return undefined;
  }
  if (measureBlockedByStepEscape(step, answers)) {
    return undefined;
  }
  return [option.measureId, option.measureValue];
}

function applyMeasureEntry(
  measures: Record<string, number>,
  entry: [measureId: string, value: number] | undefined,
): void {
  if (entry !== undefined) {
    measures[entry[0]] = entry[1];
  }
}

/**
 * Copies selected tile-format m² into the shared `area` measure.
 *
 * @param flow - Branch flow definition.
 * @param answers - Current wizard answers.
 * @param measures - Measure map to update.
 */
function applyTileFormatAreaMeasure(
  flow: FlowDefinition,
  answers: FlowAnswers,
  measures: Record<string, number>,
): void {
  for (const step of flow.steps) {
    if (!isStepVisible(step, answers)) {
      continue;
    }
    const group = step.groups.find((entry) => entry.id === "tileFormat");
    if (group === undefined) {
      continue;
    }
    for (const optionId of answers.selected[group.id] ?? []) {
      const quantity = answers.quantities[optionId];
      const option = group.options.find((entry) => entry.id === optionId);
      if (
        option?.kind === "quantity" &&
        quantity !== undefined &&
        quantity > 0
      ) {
        measures["area"] = quantity;
        return;
      }
    }
  }
}

/**
 * Derives numeric measures referenced by `quantityFrom` and tile formats.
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
  for (let stepIndex = 0; stepIndex < flow.steps.length; stepIndex += 1) {
    const step = flow.steps[stepIndex];
    if (step === undefined || !isStepVisible(step, answers)) {
      continue;
    }
    for (const group of step.groups) {
      for (const option of group.options) {
        applyMeasureEntry(
          measures,
          measureFromQuantityOption(option, answers) ??
            measureFromSelectedChoice(step, group, option, answers),
        );
      }
    }
  }
  applyTileFormatAreaMeasure(flow, answers, measures);
  return measures;
}

/** Inputs for auto-advance after an exclusive pick. */
export type ResolveAutoStepAdvanceInput = {
  /** Branch flow definition. */
  flow: FlowDefinition;
  /** Active step index. */
  stepIndex: number;
  /** Group that received the pick. */
  groupId: string;
  /** Option id from the click (not stale React state). */
  pickedOptionId: string;
  /** Current answers for visible-step resolution. */
  answers: FlowAnswers;
};

/**
 * Resolves auto-advance target after an exclusive pick on an auto step.
 *
 * @param input - Flow, step, group, picked option, and answers snapshot.
 * @returns Whether to open final or advance one step.
 */
export function resolveAutoStepAdvance(
  input: ResolveAutoStepAdvanceInput,
): "final" | "next" {
  const { flow, stepIndex, groupId, pickedOptionId, answers } = input;
  const step = flow.steps[stepIndex];
  const group = step?.groups.find((entry) => entry.id === groupId);
  const option = group?.options.find((entry) => entry.id === pickedOptionId);
  if (option?.routesToFinal === true) {
    return "final";
  }
  if (
    resolveAdjacentVisibleStepIndex(flow, answers, stepIndex, 1) === undefined
  ) {
    return "final";
  }
  return "next";
}
