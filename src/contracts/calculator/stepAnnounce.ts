/**
 * @file step progress copy for assistive tech (U13).
 */

/**
 * Fills `{current}` and `{total}` in the step announce template.
 *
 * @param template - Copy from content with placeholders.
 * @param current - One-based step index.
 * @param total - Question step count.
 * @returns Filled announce string for assistive tech.
 */
export function formatStepProgressAnnounce(
  template: string,
  current: number,
  total: number,
): string {
  return template
    .replace("{current}", String(current))
    .replace("{total}", String(total));
}
