/**
 * @file shared validation helpers for parseFlow.
 */

export { assertNonEmptyString as assertString } from "../site/assertContentStrings";

/**
 * Requires a raw JSON value to be an object.
 *
 * @param raw - Raw JSON value.
 * @param path - Validation path used in the error message.
 * @returns The value as a string-keyed record.
 * @throws {Error} When the value is not a non-null object.
 */
export function requireFlowObject(
  raw: unknown,
  path: string,
): Record<string, unknown> {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  return raw as Record<string, unknown>;
}

/**
 * Builds a validation path with a numeric index.
 *
 * @param base - Base path.
 * @param index - Array index.
 * @returns Bracketed path segment for error messages.
 */
export function pathAtIndex(base: string, index: number): string {
  return `${base}[${String(index)}]`;
}
