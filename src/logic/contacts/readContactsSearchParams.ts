/**
 * @file normalises Next.js search params for contacts loaders.
 */

/**
 * Builds {@link URLSearchParams} from a Next.js search params record.
 *
 * @param raw - Route `searchParams` object (first value when arrays).
 * @returns Query params for hand-off parsing.
 */
export function readContactsSearchParams(
  raw: Record<string, string | string[] | undefined> = {},
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) {
      continue;
    }
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined && first !== "") {
      params.set(key, first);
    }
  }
  return params;
}
