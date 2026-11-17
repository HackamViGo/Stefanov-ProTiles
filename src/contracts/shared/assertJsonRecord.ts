/**
 * @file shared JSON-object assertion for content and answer parsers.
 */

/**
 * Ensures a value is a non-null JSON object and returns it as a record.
 *
 * @param value - Raw JSON value.
 * @param label - Field path for error messages.
 * @returns The same value narrowed to a string-keyed record.
 * @throws {Error} When the value is not a JSON object.
 */
export function assertJsonRecord(
  value: unknown,
  label: string,
): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

/**
 * Assertion form of {@link assertJsonRecord} for in-place narrowing.
 *
 * @param value - Raw JSON value.
 * @param label - Field path for error messages.
 * @returns Nothing; narrows `value` to a JSON object.
 * @throws {Error} When the value is not a JSON object.
 */
export function assertIsJsonRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  assertJsonRecord(value, label);
}
