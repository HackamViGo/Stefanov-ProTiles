/**
 * @file hand-off summary text helpers for contacts prefill (K4-2, K4-4).
 */

import type { HandoffPayload } from "./handoffPayload";

function formatHandoffLine(line: HandoffPayload["lines"][number]): string {
  const title =
    line.note !== undefined ? `${line.label} (${line.note})` : line.label;
  const trailing = line.amount ?? line.badge?.label;
  return trailing !== undefined ? `${title}: ${trailing}` : title;
}

/**
 * Builds the prefilled message body from stored summary lines and total.
 *
 * @param payload - Fresh hand-off payload.
 * @param totalLabelBg - Contacts hand-off total label (K5-3).
 * @returns Multiline text for the message field.
 */
export function formatHandoffMessageText(
  payload: HandoffPayload,
  totalLabelBg: string,
): string {
  const rows = payload.lines.map((line) => formatHandoffLine(line));
  rows.push(`${totalLabelBg}: ${payload.total.value}`);
  return rows.join("\n");
}

/**
 * Fills `{count}` in the mobile details toggle copy (K4-4).
 *
 * @param template - Pattern from contacts.json `detailsToggleBg`.
 * @param count - Number of summary lines.
 * @returns Toggle label for the collapsed board.
 */
export function formatHandoffDetailsToggle(
  template: string,
  count: number,
): string {
  return template.replace("{count}", String(count));
}
