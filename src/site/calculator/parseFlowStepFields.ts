/**
 * @file optional step field parsing for parseFlow.
 */

import type { StepDefinition } from "../../contracts/calculator/flow";

/**
 * Reads required group ids from raw step JSON.
 *
 * @param record - Raw step object.
 * @returns Required group id list.
 */
export function readRequiredGroups(record: Record<string, unknown>): string[] {
  if (!Array.isArray(record["requiredGroups"])) {
    return [];
  }
  return record["requiredGroups"].filter((id): id is string => typeof id === "string");
}

/**
 * Applies optional string fields to a parsed step.
 *
 * @param step - Mutable step.
 * @param record - Raw step object.
 */
export function applyOptionalStepFields(
  step: StepDefinition,
  record: Record<string, unknown>,
): void {
  if (typeof record["hintBg"] === "string") {
    step.hintBg = record["hintBg"];
  }
  if (typeof record["nextHintBg"] === "string") {
    step.nextHintBg = record["nextHintBg"];
  }
}
