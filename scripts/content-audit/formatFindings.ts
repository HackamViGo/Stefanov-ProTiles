/**
 * @file docs/standards/testing.md — human-readable audit output for CLI and test failures.
 */

import type { AuditFinding } from "./types";

/**
 * Formats findings grouped by scope for terminal output.
 *
 * @param findings - Audit hits.
 * @returns Multi-line report string.
 */
export function formatFindingsByScope(findings: AuditFinding[]): string {
  if (findings.length === 0) {
    return "No content-architecture findings.";
  }

  const byScope = new Map<string, AuditFinding[]>();
  for (const finding of findings) {
    for (const scope of finding.scopes) {
      const list = byScope.get(scope) ?? [];
      list.push(finding);
      byScope.set(scope, list);
    }
  }

  const scopeOrder = [
    "home",
    "services",
    "projects",
    "price-list",
    "calculator",
    "about-us",
    "contacts",
    "privacy-policy",
    "shell",
    "shared",
    "infra",
  ];

  const lines: string[] = [`${String(findings.length)} finding(s):`];

  for (const scope of scopeOrder) {
    const list = byScope.get(scope);
    if (list === undefined || list.length === 0) {
      continue;
    }
    lines.push("");
    lines.push(`[${scope}]`);
    for (const finding of list) {
      lines.push(
        `  ${finding.ruleId}  ${finding.file}:${String(finding.line)}  ${finding.message}`,
      );
    }
  }

  return lines.join("\n");
}
