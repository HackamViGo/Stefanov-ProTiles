/**
 * @file Finding types for the design-token architecture audit.
 */

export type DesignTokenRuleId =
  | "unused-token"
  | "near-dupe-color"
  | "site-reads-primitive"
  | "site-hex-literal"
  | "site-var-fallback-hex"
  | "duplicate-hex-literal";

export type DesignTokenFinding = {
  ruleId: DesignTokenRuleId;
  file: string;
  line: number;
  message: string;
};

/**
 * Formats design-token findings for vitest / CLI output.
 *
 * @param findings - Audit hits.
 * @returns Multi-line report.
 */
export function formatDesignTokenFindings(
  findings: DesignTokenFinding[],
): string {
  if (findings.length === 0) {
    return "No design-token findings.";
  }

  const byRule = new Map<DesignTokenRuleId, DesignTokenFinding[]>();
  for (const finding of findings) {
    const list = byRule.get(finding.ruleId) ?? [];
    list.push(finding);
    byRule.set(finding.ruleId, list);
  }

  const lines: string[] = [
    `Design-token findings (${String(findings.length)}):`,
  ];
  for (const [ruleId, list] of [...byRule.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    lines.push(`\n[${ruleId}] (${String(list.length)})`);
    for (const f of list) {
      lines.push(`  ${f.file}:${String(f.line)} — ${f.message}`);
    }
  }
  return lines.join("\n");
}
