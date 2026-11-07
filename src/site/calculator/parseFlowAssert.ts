/**
 * @file shared validation helpers for parseFlow.
 */

/**
 * Asserts a JSON field is a non-empty string.
 *
 * @param value - Raw JSON value.
 * @param path - Field path for error messages.
 * @returns Nothing; narrows `value` when validation succeeds.
 * @throws {Error} When the value is missing or blank.
 */
export function assertString(
  value: unknown,
  path: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${path} must be a non-empty string`);
  }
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
