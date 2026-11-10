/**
 * @file whether a step group has a valid answer for navigation.
 */

import type { FlowAnswers } from "./answers";
import type { GroupDefinition } from "./flow";

/**
 * Whether the group has a selection that counts as answered.
 *
 * @param group - Group definition from the flow.
 * @param answers - Current wizard answers.
 * @returns True when the group counts as answered for Next.
 */
export function isGroupSatisfied(
  group: GroupDefinition,
  answers: FlowAnswers,
): boolean {
  const selected = answers.selected[group.id] ?? [];
  if (selected.length === 0) {
    return false;
  }
  const quantityOptions = group.options.filter(
    (option) => option.kind === "quantity",
  );
  if (quantityOptions.length === 0) {
    return true;
  }
  if (group.mode === "exclusive") {
    const activeId = selected.at(-1);
    if (activeId === undefined) {
      return false;
    }
    return (answers.quantities[activeId] ?? 0) > 0;
  }
  return selected.some((optionId) => (answers.quantities[optionId] ?? 0) > 0);
}
