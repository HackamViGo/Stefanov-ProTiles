/**
 * @file runtime validation for serialised calculator answers.
 */

import type { FlowAnswers } from "./answers";

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

function parseStringArray(raw: unknown, path: string): string[] {
  if (!Array.isArray(raw)) {
    throw new Error(`${path} must be an array`);
  }
  const result: string[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    const entry: unknown = raw[index];
    if (typeof entry !== "string") {
      throw new Error(`${path}[${String(index)}] must be a string`);
    }
    result.push(entry);
  }
  return result;
}

function parseSelected(raw: unknown, path: string): Record<string, string[]> {
  const record = assertRecord(raw, path);
  const selected: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(record)) {
    selected[key] = parseStringArray(value, `${path}.${key}`);
  }
  return selected;
}

function parseQuantities(raw: unknown, path: string): Record<string, number> {
  const record = assertRecord(raw, path);
  const quantities: Record<string, number> = {};
  for (const [key, value] of Object.entries(record)) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`${path}.${key} must be a finite number`);
    }
    quantities[key] = value;
  }
  return quantities;
}

function parsePrompts(
  raw: unknown,
  path: string,
): Record<string, "yes" | "no"> {
  const record = assertRecord(raw, path);
  const prompts: Record<string, "yes" | "no"> = {};
  for (const [key, value] of Object.entries(record)) {
    if (value !== "yes" && value !== "no") {
      throw new Error(`${path}.${key} must be "yes" or "no"`);
    }
    prompts[key] = value;
  }
  return prompts;
}

/**
 * Validates untrusted JSON as {@link FlowAnswers}.
 *
 * @param raw - Parsed JSON value from client or API.
 * @returns Normalised flow answers.
 * @throws {Error} When shape or value kinds are invalid.
 */
export function parseFlowAnswers(raw: unknown): FlowAnswers {
  const record = assertRecord(raw, "FlowAnswers");
  return {
    selected:
      record["selected"] === undefined
        ? {}
        : parseSelected(record["selected"], "FlowAnswers.selected"),
    quantities:
      record["quantities"] === undefined
        ? {}
        : parseQuantities(record["quantities"], "FlowAnswers.quantities"),
    escapes:
      record["escapes"] === undefined
        ? []
        : parseStringArray(record["escapes"], "FlowAnswers.escapes"),
    prompts:
      record["prompts"] === undefined
        ? {}
        : parsePrompts(record["prompts"], "FlowAnswers.prompts"),
  };
}
