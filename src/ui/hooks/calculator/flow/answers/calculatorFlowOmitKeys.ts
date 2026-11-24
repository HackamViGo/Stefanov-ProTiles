/**
 * @file omit one key from string or number record maps.
 */

/**
 * Returns a copy of `record` without `key`.
 *
 * @param record - Source map.
 * @param key - Key to drop.
 * @returns Map without the key.
 */
function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next: Record<string, T> = {};
  for (const [entryKey, value] of Object.entries(record)) {
    if (entryKey !== key) {
      next[entryKey] = value;
    }
  }
  return next;
}

/**
 * Returns a copy of `record` without `key`.
 *
 * @param record - Source map.
 * @param key - Key to drop.
 * @returns Map without the key.
 */
export function omitStringKey(
  record: Record<string, string>,
  key: string,
): Record<string, string> {
  return omitKey(record, key);
}

/**
 * Returns a copy of `record` without `key`.
 *
 * @param record - Source map.
 * @param key - Key to drop.
 * @returns Map without the key.
 */
export function omitNumberKey(
  record: Record<string, number>,
  key: string,
): Record<string, number> {
  return omitKey(record, key);
}
