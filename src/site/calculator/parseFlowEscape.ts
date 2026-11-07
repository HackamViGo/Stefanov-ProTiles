/**
 * @file escape block parsing for calculator flow steps.
 */

import type { StepDefinition } from "../../contracts/calculator/flow";
import { assertString } from "./parseFlowAssert";

/**
 * Parses an optional escape object on a step.
 *
 * @param raw - Raw escape JSON.
 * @param path - Validation path prefix.
 * @returns Parsed escape or undefined.
 * @throws {Error} When effect or required strings are invalid.
 */
export function parseStepEscape(
  raw: unknown,
  path: string,
): StepDefinition["escape"] {
  if (typeof raw !== "object" || raw === null) {
    return undefined;
  }
  const escape = raw as Record<string, unknown>;
  assertString(escape["id"], `${path}.escape.id`);
  assertString(escape["labelBg"], `${path}.escape.labelBg`);
  assertString(escape["lineLabelBg"], `${path}.escape.lineLabelBg`);
  const effect = escape["effect"];
  if (effect !== "add_inspection_line" && effect !== "skip_to_final") {
    throw new Error(`${path}.escape.effect is invalid`);
  }
  return {
    id: escape["id"],
    labelBg: escape["labelBg"],
    lineLabelBg: escape["lineLabelBg"],
    effect,
  };
}
