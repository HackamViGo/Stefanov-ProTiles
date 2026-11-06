/**
 * @file types and report formatter for the design-token audit.
 */

/** Registered rule ids emitted by the design-token scanner. */
export type DesignTokenRuleId =
  | "unused-token"
  | "near-dupe-color"
  | "site-reads-primitive"
  | "site-hex-literal"
  | "site-var-fallback-hex"
  | "duplicate-hex-literal"
  /** Raw rgb()/rgba() in site/*.css (not themes). */
  | "site-rgb-literal"
  /** rgb(23 25 28 / …) charcoal channel clone in themes.css only. */
  | "theme-charcoal-rgb"
  /** rgb(0 0 0 / …) in themes.css only (site blacks → site-rgb-literal). */
  | "theme-black-rgb"
  /** Semantic token in themes.css whose value is a bare #hex. */
  | "semantic-raw-hex"
  /** --color-* / --shadow-* / --gradient-* defined in primitives.css. */
  | "primitive-hosts-semantic"
  /** [data-theme=…] selector in site CSS. */
  | "site-theme-selector"
  /** --color-footer-bg stays charcoal in both themes. */
  | "footer-always-dark";

/** One design-token audit hit with file location and message. */
export type DesignTokenFinding = {
  /** Rule that fired. */
  ruleId: DesignTokenRuleId;
  /** Repo-relative file path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Human-readable detail. */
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

  const byRule = new Map<string, DesignTokenFinding[]>();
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
