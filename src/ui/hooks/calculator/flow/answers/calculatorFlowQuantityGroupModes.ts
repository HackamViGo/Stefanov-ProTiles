/**
 * @file exclusive vs multiple quantity selection patches.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { clearsGroupOptionIds } from "@/contracts/calculator/groupSelection";
import { omitNumberKey } from "./calculatorFlowOmitKeys";

/** Shared inputs for exclusive and multiple quantity updates. */
export type QuantityPatchInput = {
  /** Active branch definition. */
  flowDefinition: FlowDefinition | null;
  /** Active step index. */
  stepIndex: number | undefined;
  /** Updated option id. */
  optionId: string;
  /** Current numeric quantities. */
  quantities: FlowAnswers["quantities"];
  /** Current selected option ids. */
  selected: FlowAnswers["selected"];
  /** Whether to select the option without adding its value. */
  markSelectedOnly: boolean;
  /** Parsed positive quantity value. */
  parsed: number;
};

/** Patched quantity and selection state. */
export type QuantityPatchResult = Pick<FlowAnswers, "quantities" | "selected">;

/**
 * Applies a quantity pick in an exclusive group.
 *
 * @param input - Quantity patch input.
 * @param group - Exclusive group definition.
 * @returns Patched quantities and selected map.
 */
export function applyExclusiveQuantity(
  input: QuantityPatchInput,
  group: FlowDefinition["steps"][number]["groups"][number],
): QuantityPatchResult {
  let quantities = { ...input.quantities };
  const selected = { ...input.selected };
  for (const peer of group.options) {
    if (peer.id !== input.optionId && peer.kind === "quantity") {
      quantities = omitNumberKey(quantities, peer.id);
    }
  }
  selected[group.id] = [input.optionId];
  if (input.markSelectedOnly) {
    return { quantities, selected };
  }
  return {
    quantities: { ...quantities, [input.optionId]: input.parsed },
    selected,
  };
}

/**
 * Applies a quantity pick in a multiple-selection group.
 *
 * @param input - Quantity patch input.
 * @param group - Multiple group definition.
 * @returns Patched quantities and selected map.
 */
export function applyMultipleQuantity(
  input: QuantityPatchInput,
  group: FlowDefinition["steps"][number]["groups"][number],
): QuantityPatchResult {
  const selected = { ...input.selected };
  const current = new Set(selected[group.id] ?? []);
  const clearIds =
    input.flowDefinition !== null && input.stepIndex !== undefined
      ? clearsGroupOptionIds(input.flowDefinition, input.stepIndex, group.id)
      : [];
  for (const clearId of clearIds) {
    current.delete(clearId);
  }
  current.add(input.optionId);
  selected[group.id] = [...current];
  if (input.markSelectedOnly) {
    return { quantities: input.quantities, selected };
  }
  return {
    quantities: { ...input.quantities, [input.optionId]: input.parsed },
    selected,
  };
}
