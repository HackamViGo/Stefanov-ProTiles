/**
 * @file UI-LOGIC-DATA.md — shared non-empty string checks for content JSON parsers.
 */

/**
 * Ensures a JSON field is a non-empty string.
 *
 * @param value - Raw JSON value.
 * @param field - Field path for error messages.
 */
export function assertNonEmptyString(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string`);
  }
}
