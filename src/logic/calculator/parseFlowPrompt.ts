/**
 * @file step prompt parsing for calculator flows.
 */

import type { PromptDefinition } from "../../contracts/calculator/flow";
import { assertString } from "./parseFlowAssert";

/**
 * Parses an optional prompt object on a step.
 *
 * @param raw - Raw prompt JSON.
 * @param path - Validation path prefix.
 * @returns Parsed prompt or undefined.
 * @throws {Error} When required fields are invalid.
 */
export function parseStepPrompt(
  raw: unknown,
  path: string,
): PromptDefinition | undefined {
  if (typeof raw !== "object" || raw === null) {
    return undefined;
  }
  const record = raw as Record<string, unknown>;
  assertString(record["id"], `${path}.prompt.id`);
  assertString(record["titleBg"], `${path}.prompt.titleBg`);
  assertString(record["bodyBg"], `${path}.prompt.bodyBg`);
  assertString(record["yesBg"], `${path}.prompt.yesBg`);
  assertString(record["noBg"], `${path}.prompt.noBg`);
  if (record["showWhen"] !== "anyPositiveQuantity") {
    throw new Error(`${path}.prompt.showWhen is invalid`);
  }
  if (!Array.isArray(record["watch"])) {
    throw new Error(`${path}.prompt.watch must be an array`);
  }
  const watch = record["watch"].filter(
    (id): id is string => typeof id === "string",
  );
  if (watch.length < 1) {
    throw new Error(`${path}.prompt.watch must list option ids`);
  }
  assertString(record["yesAddsLineOf"], `${path}.prompt.yesAddsLineOf`);
  return {
    id: record["id"],
    titleBg: record["titleBg"],
    bodyBg: record["bodyBg"],
    yesBg: record["yesBg"],
    noBg: record["noBg"],
    showWhen: "anyPositiveQuantity",
    watch,
    yesAddsLineOf: record["yesAddsLineOf"],
  };
}
