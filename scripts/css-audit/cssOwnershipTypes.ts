/**
 * @file Finding types for CSS file-ownership audit (no overlap with token color rules).
 */

export type CssOwnershipRuleId = "footer-hosts-foreign-media";

export type CssOwnershipFinding = {
  ruleId: CssOwnershipRuleId;
  file: string;
  line: number;
  message: string;
};

/**
 * Formats CSS ownership findings for CLI / vitest.
 *
 * @param findings - Ownership hits.
 * @returns Multi-line report.
 */
export function formatCssOwnershipFindings(
  findings: CssOwnershipFinding[],
): string {
  if (findings.length === 0) {
    return "No CSS ownership findings.";
  }

  const lines: string[] = [
    `CSS ownership findings (${String(findings.length)}):`,
  ];
  for (const f of findings) {
    lines.push(`  [${f.ruleId}] ${f.file}:${String(f.line)} — ${f.message}`);
  }
  return lines.join("\n");
}
