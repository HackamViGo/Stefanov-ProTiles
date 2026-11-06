/**
 * @file types and report formatter for the CSS ownership audit.
 */

/** Registered rule ids for the CSS file-ownership scanner. */
export type CssOwnershipRuleId = "footer-hosts-foreign-media";

/** One CSS ownership audit hit with file location and message. */
export type CssOwnershipFinding = {
  /** Rule that fired. */
  ruleId: CssOwnershipRuleId;
  /** Repo-relative CSS path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Human-readable detail. */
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
