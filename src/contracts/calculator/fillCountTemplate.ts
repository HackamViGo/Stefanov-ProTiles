/**
 * @file fills `{count}` in calculator page copy templates.
 */

/**
 * Replaces `{count}` with the numeric value.
 *
 * @param template - Copy from content with a `{count}` placeholder.
 * @param count - Line or item count.
 * @returns Filled label string.
 */
export function fillCountTemplate(template: string, count: number): string {
  return template.replace("{count}", String(count));
}
