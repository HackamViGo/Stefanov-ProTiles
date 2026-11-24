/**
 * @file pure helpers for group option selection (e.g. "no demolition").
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, GroupDefinition, OptionDefinition } from "./flow";

/**
 * Finds a group definition on the active step.
 *
 * @param flow - Branch flow definition.
 * @param stepIndex - Active step index.
 * @param groupId - Group id.
 * @returns Matching group or undefined.
 */
export function findFlowGroup(
  flow: FlowDefinition,
  stepIndex: number,
  groupId: string,
): GroupDefinition | undefined {
  return flow.steps[stepIndex]?.groups.find((entry) => entry.id === groupId);
}

/**
 * Finds an option definition on the active step.
 *
 * @param flow - Branch flow definition.
 * @param stepIndex - Active step index.
 * @param groupId - Group id.
 * @param optionId - Option id.
 * @returns Matching option or undefined.
 */
export function findFlowOption(
  flow: FlowDefinition,
  stepIndex: number,
  groupId: string,
  optionId: string,
): OptionDefinition | undefined {
  const group = findFlowGroup(flow, stepIndex, groupId);
  return group?.options.find((entry) => entry.id === optionId);
}

/**
 * Returns ids of options in a group marked `clearsGroup`.
 *
 * @param flow - Branch flow definition.
 * @param stepIndex - Active step index.
 * @param groupId - Group id.
 * @returns Option ids with `clearsGroup: true`.
 */
export function clearsGroupOptionIds(
  flow: FlowDefinition,
  stepIndex: number,
  groupId: string,
): string[] {
  const group = findFlowGroup(flow, stepIndex, groupId);
  if (group === undefined) {
    return [];
  }
  return group.options
    .filter((option) => option.clearsGroup === true)
    .map((option) => option.id);
}

/**
 * Returns ids of quantity options in a group.
 *
 * @param groupOptions - Options in the group.
 * @returns Quantity option ids.
 */
export function quantityOptionIds(groupOptions: OptionDefinition[]): string[] {
  return groupOptions
    .filter((option) => option.kind === "quantity")
    .map((option) => option.id);
}

/**
 * Returns ids of quantity options on one flow step.
 *
 * @param step - Flow step definition.
 * @returns Quantity option ids across the step.
 */
export function flowStepQuantityOptionIds(
  step: FlowDefinition["steps"][number],
): string[] {
  return step.groups.flatMap((group) => quantityOptionIds(group.options));
}

/**
 * Strips quantity selections for every quantity option in the group.
 *
 * @param groupOptions - Options in the group.
 * @param quantities - Current quantity map.
 * @returns Quantities without keys for quantity options in the group.
 */
export function omitGroupQuantities(
  groupOptions: OptionDefinition[],
  quantities: FlowAnswers["quantities"],
): FlowAnswers["quantities"] {
  const drop = new Set(quantityOptionIds(groupOptions));
  const next: FlowAnswers["quantities"] = {};
  for (const [key, value] of Object.entries(quantities)) {
    if (!drop.has(key)) {
      next[key] = value;
    }
  }
  return next;
}

/**
 * Applies a group option click to answers (clearsGroup and toggle rules).
 *
 * @param input - Flow, step, group, option, and previous answers.
 * @returns Updated answers before prompt sync.
 */
export function applyCalculatorGroupSelect(input: {
  flow: FlowDefinition;
  stepIndex: number;
  groupId: string;
  optionId: string;
  exclusive: boolean;
  prev: FlowAnswers;
}): FlowAnswers {
  const picked = findFlowOption(
    input.flow,
    input.stepIndex,
    input.groupId,
    input.optionId,
  );
  const stepDef = input.flow.steps[input.stepIndex];
  const groupDef = stepDef?.groups.find((entry) => entry.id === input.groupId);

  if (picked?.clearsGroup === true && groupDef !== undefined) {
    return {
      ...input.prev,
      selected: { ...input.prev.selected, [input.groupId]: [input.optionId] },
      quantities: omitGroupQuantities(groupDef.options, input.prev.quantities),
    };
  }

  const next = { ...input.prev, selected: { ...input.prev.selected } };
  const current = [...(next.selected[input.groupId] ?? [])];
  const withoutClears = current.filter(
    (id) =>
      !clearsGroupOptionIds(
        input.flow,
        input.stepIndex,
        input.groupId,
      ).includes(id),
  );

  if (input.exclusive) {
    next.selected[input.groupId] = [input.optionId];
  } else if (withoutClears.includes(input.optionId)) {
    next.selected[input.groupId] = withoutClears.filter(
      (id) => id !== input.optionId,
    );
  } else {
    next.selected[input.groupId] = [...withoutClears, input.optionId];
  }

  return next;
}

/**
 * Keeps at most one selection per exclusive group (last pick wins).
 *
 * @param flow - Branch flow definition.
 * @param answers - Current answers.
 * @returns Answers with exclusive groups trimmed to a single option id.
 */
export function coerceExclusiveGroupSelections(
  flow: FlowDefinition,
  answers: FlowAnswers,
): FlowAnswers {
  let changed = false;
  const selected = { ...answers.selected };

  for (const step of flow.steps) {
    for (const group of step.groups) {
      if (group.mode !== "exclusive") {
        continue;
      }
      const ids = selected[group.id];
      const last = ids?.at(-1);
      if (ids !== undefined && ids.length > 1 && last !== undefined) {
        selected[group.id] = [last];
        changed = true;
      }
    }
  }

  return changed ? { ...answers, selected } : answers;
}
