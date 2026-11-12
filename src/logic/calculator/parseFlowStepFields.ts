/**
 * @file optional step field parsing for parseFlow.
 */

import type {
  StepDefinition,
  StepNudgeGroup,
  StepVisibleWhen,
} from "../../contracts/calculator/flow";

/**
 * Reads required group ids from raw step JSON.
 *
 * @param record - Raw step object.
 * @returns Required group id list.
 * @throws {Error} When requiredGroups is present but not a string array.
 */
export function readRequiredGroups(record: Record<string, unknown>): string[] {
  const raw = record["requiredGroups"];
  if (raw === undefined) {
    return [];
  }
  if (!Array.isArray(raw)) {
    throw new Error("flow step requiredGroups must be an array when present");
  }
  return raw.map((id, index) => {
    if (typeof id !== "string") {
      throw new Error(
        `flow step requiredGroups[${String(index)}] must be a string`,
      );
    }
    return id;
  });
}

/**
 * Applies optional string fields to a parsed step.
 *
 * @param step - Mutable step.
 * @param record - Raw step object.
 * @throws {Error} When `nudgeGroups` is not an array.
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
  const stepId = String(record["id"]);
  const nudge = record["nudgeGroup"];
  if (nudge !== undefined) {
    step.nudgeGroup = readNudgeGroup(nudge, `${stepId}.nudgeGroup`);
  }
  const nudges = record["nudgeGroups"];
  if (nudges !== undefined) {
    if (!Array.isArray(nudges)) {
      throw new Error(`${stepId}.nudgeGroups must be an array`);
    }
    step.nudgeGroups = nudges.map((item, index) =>
      readNudgeGroup(item, `${stepId}.nudgeGroups[${String(index)}]`),
    );
  }
  const visibleWhen = readVisibleWhen(record["visibleWhen"], stepId);
  if (visibleWhen !== undefined) {
    step.visibleWhen = visibleWhen;
  }
}

function readVisibleWhen(
  raw: unknown,
  stepId: string,
): StepVisibleWhen | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${stepId}.visibleWhen must be an object`);
  }
  const record = raw as Record<string, unknown>;
  if (typeof record["groupId"] !== "string" || record["groupId"].length === 0) {
    throw new Error(`${stepId}.visibleWhen.groupId is required`);
  }
  if (!Array.isArray(record["optionIds"]) || record["optionIds"].length === 0) {
    throw new Error(
      `${stepId}.visibleWhen.optionIds must be a non-empty array`,
    );
  }
  const optionIds = record["optionIds"].filter(
    (id): id is string => typeof id === "string" && id.length > 0,
  );
  if (optionIds.length === 0) {
    throw new Error(
      `${stepId}.visibleWhen.optionIds must be a non-empty array`,
    );
  }
  return { groupId: record["groupId"], optionIds };
}

function readNudgeGroup(raw: unknown, path: string): StepNudgeGroup {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  const record = raw as Record<string, unknown>;
  if (typeof record["groupId"] !== "string" || record["groupId"].length === 0) {
    throw new Error(`${path}.groupId is required`);
  }
  if (
    typeof record["promptBg"] !== "string" ||
    record["promptBg"].length === 0
  ) {
    throw new Error(`${path}.promptBg is required`);
  }
  return { groupId: record["groupId"], promptBg: record["promptBg"] };
}
