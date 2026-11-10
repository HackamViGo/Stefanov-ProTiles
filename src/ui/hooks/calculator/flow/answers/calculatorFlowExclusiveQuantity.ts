/**
 * @file routes quantity updates to exclusive or multiple group handlers.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import {
  applyExclusiveQuantity,
  applyMultipleQuantity,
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
export function applyQuantityGroupSelection(input: {
  flowDefinition: FlowDefinition | null;
  stepIndex: number | undefined;
  optionId: string;
  quantities: FlowAnswers["quantities"];
  selected: FlowAnswers["selected"];
  markSelectedOnly: boolean;
  parsed: number;
}): Pick<FlowAnswers, "quantities" | "selected"> {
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
