/**
 * @file routes quantity updates to exclusive or multiple group handlers.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import {
  applyExclusiveQuantity,
  applyMultipleQuantity,
  type QuantityPatchInput,
  type QuantityPatchResult,
} from "./calculatorFlowQuantityGroupModes";

function findGroupForOption(
  flowDefinition: FlowDefinition | null,
  stepIndex: number | undefined,
  optionId: string,
) {
  const stepDef =
    flowDefinition !== null && stepIndex !== undefined
      ? flowDefinition.steps[stepIndex]
      : undefined;
  return stepDef?.groups.find((group) =>
    group.options.some((row) => row.id === optionId),
  );
}

/**
 * Updates answers when a quantity field changes inside its group.
 *
 * @param input - Flow context and parsed quantity.
 * @returns Patched quantities and selected map.
 */
export function applyQuantityGroupSelection(
  input: QuantityPatchInput,
): QuantityPatchResult {
  const group = findGroupForOption(
    input.flowDefinition,
    input.stepIndex,
    input.optionId,
  );
  if (group === undefined) {
    return { quantities: input.quantities, selected: input.selected };
  }
  if (group.mode === "exclusive") {
    return applyExclusiveQuantity(input, group);
  }
  return applyMultipleQuantity(input, group);
}
