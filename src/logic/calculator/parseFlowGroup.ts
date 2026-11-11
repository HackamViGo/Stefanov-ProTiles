/**
 * @file group parsing for calculator flows.
 */

import type {
  GroupDefinition,
  OptionDefinition,
} from "../../contracts/calculator/flow";
import { assertString, pathAtIndex } from "./parseFlowAssert";
import { parseOption } from "./parseFlowOption";

function validateOptionCounts(options: OptionDefinition[], path: string): void {
  if (options.length < 1 || options.length > 6) {
    throw new Error(`${path}.options count must be 1..6 (measure) or 2..6`);
  }
  const measureOnly =
    options.length >= 1 &&
    options.every(
      (option) => option.kind === "quantity" && option.measureId !== undefined,
    );
  if (!measureOnly && (options.length < 2 || options.length > 6)) {
    throw new Error(`${path}.options count must be 2..6`);
  }
}

/**
 * Parses one group object from flow JSON.
 *
 * @param raw - Raw group JSON.
 * @param path - Validation path.
 * @param stepAdvance - Parent step advance mode for option rules.
 * @returns Parsed group.
 * @throws {Error} When shape, mode, or option counts are invalid.
 */
export function parseGroup(
  raw: unknown,
  path: string,
  stepAdvance?: "auto" | "manual",
): GroupDefinition {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  const record = raw as Record<string, unknown>;
  assertString(record["id"], `${path}.id`);
  const mode = record["mode"];
  if (mode !== "exclusive" && mode !== "multiple") {
    throw new Error(`${path}.mode is invalid`);
  }
  if (!Array.isArray(record["options"])) {
    throw new Error(`${path}.options must be an array`);
  }
  const answerOnly = stepAdvance === "auto" && mode === "exclusive";
  const options = record["options"].map((item, index) =>
    parseOption(item, pathAtIndex(`${path}.options`, index), answerOnly),
  );
  validateOptionCounts(options, path);
  const group: GroupDefinition = {
    id: record["id"],
    mode,
    options,
  };
  if (typeof record["titleBg"] === "string") {
    group.titleBg = record["titleBg"];
  }
  if (record["requireEveryQuantity"] === true) {
    group.requireEveryQuantity = true;
  }
  return group;
}
