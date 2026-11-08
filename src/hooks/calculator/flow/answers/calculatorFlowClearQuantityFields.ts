/**
 * @file clear quantity field strings for one wizard group.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";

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
  const group = flow.steps[stepIndex]?.groups.find(
    (entry) => entry.id === groupId,
  );
  if (group === undefined) {
    return prev;
  }
  const drop = new Set(
    group.options
      .filter((option) => option.kind === "quantity")
      .map((option) => option.id),
  );
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(prev)) {
    if (!drop.has(key)) {
      next[key] = value;
    }
  }
  return next;
}
