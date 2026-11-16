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

/**
 * Reads a fixed list of required non-empty string fields from a JSON record.
 *
 * @typeParam T - Tuple of required string field names.
 * @param record - Object already checked as a JSON record.
 * @param path - Field path prefix for error messages.
 * @param fields - Required string keys.
 * @returns A record containing only the requested string fields.
 * @throws {Error} When any listed field is missing or blank.
 */
export function readRequiredStrings<const T extends readonly string[]>(
  record: Record<string, unknown>,
  path: string,
  fields: T,
): { [K in T[number]]: string } {
  const out = {} as { [K in T[number]]: string };
  for (const field of fields) {
    const value = record[field];
    assertNonEmptyString(value, `${path}.${field}`);
    out[field as T[number]] = value;
  }
  return out;
}
