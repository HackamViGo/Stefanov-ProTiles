/**
 * @file empty quantity un-mark when another card is clicked (I10, Q13).
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";

/**
 * Removes selection marks for quantity options with no positive value.
 *
 * @param flow - Active branch flow.
 * @param answers - Current answers.
 * @param exceptOptionId - Option being activated; kept marked even if empty.
 * @returns Updated answers with empty quantity cards unmarked.
 */
export function cleanEmptyQuantitySelections(
  flow: FlowDefinition,
  answers: FlowAnswers,
  exceptOptionId?: string,
): FlowAnswers {
  const selected = { ...answers.selected };
  let changed = false;

  for (const step of flow.steps) {
    for (const group of step.groups) {
      const optionIds = new Set(group.options.map((option) => option.id));
      const current = [...(selected[group.id] ?? [])];
      const kept = current.filter((optionId) => {
        if (optionId === exceptOptionId) {
          return true;
        }
        const option = group.options.find((entry) => entry.id === optionId);
        if (option?.kind !== "quantity") {
          return true;
        }
        if (!optionIds.has(optionId)) {
          return true;
        }
        const qty = answers.quantities[optionId] ?? 0;
        return qty > 0;
      });
      if (kept.length !== current.length) {
        changed = true;
        selected[group.id] = kept;
      }
    }
  }

  return changed ? { ...answers, selected } : answers;
}
