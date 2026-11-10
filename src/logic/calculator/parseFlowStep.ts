/**
 * @file step parsing for calculator flows.
 */

import type { StepDefinition } from "../../contracts/calculator/flow";
import { assertString, pathAtIndex } from "./parseFlowAssert";
import { parseGroup } from "./parseFlowGroup";
import { parseStepEscape } from "./parseFlowEscape";
import { parseStepPrompt } from "./parseFlowPrompt";
import {
  applyOptionalStepFields,
  readRequiredGroups,
} from "./parseFlowStepFields";

function assertAutoAdvanceShape(
  groups: StepDefinition["groups"],
  path: string,
): void {
  if (groups.length !== 1 || groups[0]?.mode !== "exclusive") {
    throw new Error(`${path} auto advance needs one exclusive group`);
  }
  const hasQuantity = groups[0].options.some(
    (option) => option.kind === "quantity",
  );
  if (hasQuantity) {
    throw new Error(`${path} auto advance cannot include quantity`);
  }
}

function readStepAdvance(
  record: Record<string, unknown>,
  path: string,
): StepDefinition["advance"] {
  const advance = record["advance"];
  if (advance !== "auto" && advance !== "manual") {
    throw new Error(`${path}.advance is invalid`);
  }
  return advance;
}

function parseStepGroups(
  record: Record<string, unknown>,
  path: string,
  advance: StepDefinition["advance"],
): StepDefinition["groups"] {
  if (!Array.isArray(record["groups"])) {
    throw new Error(`${path}.groups must be an array`);
  }
  const groups = record["groups"].map((item, index) =>
    parseGroup(item, pathAtIndex(`${path}.groups`, index), advance),
  );
  if (groups.length < 1 || groups.length > 2) {
    throw new Error(`${path}.groups count must be 1..2`);
  }
  return groups;
}

function assertNextHintWhenRequired(
  record: Record<string, unknown>,
  path: string,
  requiredGroups: StepDefinition["requiredGroups"],
): void {
  if (requiredGroups.length === 0) {
    return;
  }
  if (typeof record["nextHintBg"] === "string") {
    return;
  }
  throw new Error(`${path}.nextHintBg required when requiredGroups is set`);
}

function applyEscapeAndPrompt(
  step: StepDefinition,
  record: Record<string, unknown>,
  path: string,
): void {
  const escape = parseStepEscape(record["escape"], path);
  if (escape !== undefined) {
    step.escape = escape;
  }
  const prompt = parseStepPrompt(record["prompt"], path);
  if (prompt !== undefined) {
    step.prompt = prompt;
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
  const advance = readStepAdvance(record, path);
  const groups = parseStepGroups(record, path, advance);
  const requiredGroups = readRequiredGroups(record);
  assertNextHintWhenRequired(record, path, requiredGroups);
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
  applyEscapeAndPrompt(step, record, path);
  return step;
}
