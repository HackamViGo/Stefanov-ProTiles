/**
 * @file plain-text summary lines for messenger hand-off from the final screen.
 */

/**
 * Joins non-empty summary lines for encode/copy.
 *
 * @param lines - Ready strings from Data or formatted templates.
 * @returns Multi-line message.
 */
export function joinCalculatorChannelSummary(lines: string[]): string {
  return lines.filter((line) => line.trim() !== "").join("\n");
}
