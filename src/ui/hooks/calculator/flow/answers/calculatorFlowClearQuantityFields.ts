/**
 * @file clear quantity field strings for one wizard group.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import {
  findFlowGroup,
  flowStepQuantityOptionIds,
  quantityOptionIds,
} from "@/contracts/calculator/groupSelection";

function omitStringKeys(
  record: Record<string, string>,
  drop: ReadonlySet<string>,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(record)) {
    if (!drop.has(key)) {
      next[key] = value;
    }
  }
  return next;
}

/**
 * Drops quantity option keys from the string map for one group.
 *
 * @param flow - Active branch definition.
 * @param stepIndex - Active step index.
 * @param groupId - Group to clear.
 * @param prev - Current quantity field strings.
 * @returns Updated quantity field strings.
 */
export function clearGroupQuantityFieldStrings(
  flow: FlowDefinition,
  stepIndex: number,
  groupId: string,
  prev: Record<string, string>,
): Record<string, string> {
  const group = findFlowGroup(flow, stepIndex, groupId);
  if (group === undefined) {
    return prev;
  }
  const drop = new Set(quantityOptionIds(group.options));
  return omitStringKeys(prev, drop);
}

/**
 * Drops quantity option keys from the string map for one flow step.
 *
 * @param flow - Active branch definition.
 * @param stepIndex - Active step index.
 * @param prev - Current quantity field strings.
 * @returns Updated quantity field strings.
 */
export function clearStepQuantityFieldStrings(
  flow: FlowDefinition,
  stepIndex: number,
  prev: Record<string, string>,
): Record<string, string> {
  const step = flow.steps[stepIndex];
  if (step === undefined) {
    return prev;
  }
  const drop = new Set(flowStepQuantityOptionIds(step));
  return omitStringKeys(prev, drop);
}
