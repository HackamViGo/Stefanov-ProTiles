/**
 * @file step parsing for calculator flows.
 */

import type { StepDefinition } from "../../contracts/calculator/flow";
import { assertString, pathAtIndex } from "./parseFlowAssert";
import { parseGroup } from "./parseFlowGroup";
import { parseStepEscape } from "./parseFlowEscape";
import { applyOptionalStepFields, readRequiredGroups } from "./parseFlowStepFields";

function assertAutoAdvanceShape(groups: StepDefinition["groups"], path: string): void {
  if (groups.length !== 1 || groups[0]?.mode !== "exclusive") {
    throw new Error(`${path} auto advance needs one exclusive group`);
  }
  const hasQuantity = groups[0].options.some((option) => option.kind === "quantity");
  if (hasQuantity) {
    throw new Error(`${path} auto advance cannot include quantity`);
  }
}

/**
 * Parses one step object from flow JSON.
 *
 * @param raw - Raw step JSON.
 * @param path - Validation path.
 * @returns Parsed step.
 * @throws {Error} When advance, groups, or auto-advance shape is invalid.
 */
export function parseStep(raw: unknown, path: string): StepDefinition {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  const record = raw as Record<string, unknown>;
  assertString(record["id"], `${path}.id`);
  assertString(record["questionBg"], `${path}.questionBg`);
  const advance = record["advance"];
  if (advance !== "auto" && advance !== "manual") {
    throw new Error(`${path}.advance is invalid`);
  }
  if (!Array.isArray(record["groups"])) {
    throw new Error(`${path}.groups must be an array`);
  }
  const groups = record["groups"].map((item, index) =>
    parseGroup(
      item,
      pathAtIndex(`${path}.groups`, index),
      advance,
    ),
  );
  if (groups.length < 1 || groups.length > 2) {
    throw new Error(`${path}.groups count must be 1..2`);
  }
  const requiredGroups = readRequiredGroups(record);
  if (requiredGroups.length > 0 && typeof record["nextHintBg"] !== "string") {
    throw new Error(`${path}.nextHintBg required when requiredGroups is set`);
  }
  if (advance === "auto") {
    assertAutoAdvanceShape(groups, path);
  }
  const step: StepDefinition = {
    id: record["id"],
    questionBg: record["questionBg"],
    advance,
    groups,
    requiredGroups,
  };
  applyOptionalStepFields(step, record);
  const escape = parseStepEscape(record["escape"], path);
  if (escape !== undefined) {
    step.escape = escape;
  }
  return step;
}
