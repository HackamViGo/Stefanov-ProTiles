/**
 * @file immutable record helpers for calculator answers.
 */

/**
 * Returns a copy of a string record without one key.
 *
 * @param record - Source map.
 * @param key - Key to drop.
 * @returns Shallow copy without the key.
 */
export function omitStringKey(
  record: Record<string, string>,
  key: string,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [entryKey, value] of Object.entries(record)) {
    if (entryKey !== key) {
      next[entryKey] = value;
    }
  }
  return next;
}

/**
 * Returns a copy of a numeric record without one key.
 *
 * @param record - Source map.
 * @param key - Key to drop.
 * @returns Shallow copy without the key.
 */
export function omitNumberKey(
  record: Record<string, number>,
  key: string,
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [entryKey, value] of Object.entries(record)) {
    if (entryKey !== key) {
      next[entryKey] = value;
    }
  }
  return next;
}
