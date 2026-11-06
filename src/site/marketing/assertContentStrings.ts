/**
 * @file shared non-empty string checks for content JSON parsers.
 */

/**
 * Ensures a JSON field is a non-empty string.
 *
 * @param value - Raw JSON value.
 * @param field - Field path for error messages.
 * @returns Nothing; narrows `value` to a non-empty string when validation succeeds.
 * @throws {Error} When the value is missing or blank.
 */
export function assertNonEmptyString(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string`);
  }
}
