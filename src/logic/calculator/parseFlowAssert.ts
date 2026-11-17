/**
 * @file shared validation helpers for parseFlow.
 */

export { assertNonEmptyString as assertString } from "../site/assertContentStrings";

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
