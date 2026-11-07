/**
 * @file option parsing for calculator flows.
 */

import type { OptionDefinition } from "../../contracts/calculator/flow";
import { assertString } from "./parseFlowAssert";

function readOptionKind(
  raw: Record<string, unknown>,
  path: string,
): OptionDefinition["kind"] {
  const kind = raw["kind"];
  if (kind !== "choice" && kind !== "toggle" && kind !== "quantity") {
    throw new Error(`${path}.kind is invalid`);
  }
  return kind;
}

function assignOptionalOptionFields(
  option: OptionDefinition,
  record: Record<string, unknown>,
): void {
  if (typeof record["descriptionBg"] === "string") {
    option.descriptionBg = record["descriptionBg"];
  }
  if (typeof record["catalogCode"] === "string") {
    option.catalogCode = record["catalogCode"];
  }
  if (
    record["unit"] === "m2" ||
    record["unit"] === "linear_m" ||
    record["unit"] === "item"
  ) {
    option.unit = record["unit"];
  }
  if (typeof record["step"] === "number" && record["step"] > 0) {
    option.step = record["step"];
  }
  if (typeof record["measureId"] === "string") {
    option.measureId = record["measureId"];
  }
  if (typeof record["quantityFrom"] === "string") {
    option.quantityFrom = record["quantityFrom"];
  }
  if (record["routesToFinal"] === true) {
    option.routesToFinal = true;
  }
}

function validateOptionRules(
  option: OptionDefinition,
  path: string,
  allowAnswerOnly = false,
): void {
  if (
    option.kind === "quantity" &&
    option.catalogCode !== undefined &&
    option.measureId !== undefined
  ) {
    throw new Error(`${path} cannot have both catalogCode and measureId`);
  }
  if (
    !allowAnswerOnly &&
    option.kind === "choice" &&
    option.routesToFinal !== true &&
    option.catalogCode === undefined
  ) {
    const hasRouting =
      option.measureId !== undefined || option.quantityFrom !== undefined;
    if (!hasRouting) {
      throw new Error(`${path} choice without catalogCode must affect routing`);
    }
  }
}

/**
 * Parses one option object from flow JSON.
 *
 * @param raw - Raw option JSON.
 * @param path - Validation path.
 * @param allowAnswerOnly - Whether routing-less choice is allowed.
 * @returns Parsed option.
 * @throws {Error} When kind, catalog, or routing rules fail.
 */
export function parseOption(
  raw: unknown,
  path: string,
  allowAnswerOnly = false,
): OptionDefinition {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  const record = raw as Record<string, unknown>;
  assertString(record["id"], `${path}.id`);
  const kind = readOptionKind(record, path);
  assertString(record["titleBg"], `${path}.titleBg`);
  const option: OptionDefinition = {
    id: record["id"],
    kind,
    titleBg: record["titleBg"],
  };
  assignOptionalOptionFields(option, record);
  validateOptionRules(option, path, allowAnswerOnly);
  return option;
}
