/**
 * @file audit gate: frontmatter related must not cite gitignored plan/archive paths.
 */

import { describe, expect, it } from "vitest";

import {
  listTrackedMarkdownFiles,
  readTrackedMarkdown,
} from "./markdownLinkScan";

const ARCHIVE_RELATED =
  /^\s*-\s+(?:\.\.\/)*(?:docs\/)?plan\/archive\/|^\s*-\s+archive\//;

/**
 * Extracts the YAML frontmatter body (between opening --- fences).
 *
 * @param text - Full markdown file contents.
 * @returns Frontmatter text or empty string when absent.
 */
function frontmatterBody(text: string): string {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) {
    return "";
  }
  const end = text.indexOf("\n---", 4);
  if (end < 0) {
    return "";
  }
  return text.slice(4, end);
}

/**
 * Finds tracked docs whose `related:` lists a `docs/plan/archive/` (or plan-relative `archive/`) path.
 *
 * @returns Human-readable violation lines.
 */
export function findArchiveRelatedViolations(): string[] {
  const violations: string[] = [];
  for (const file of listTrackedMarkdownFiles()) {
    if (file.startsWith("docs/plan/archive/")) continue;
    const fm = frontmatterBody(readTrackedMarkdown(file));
    if (!fm.includes("related:")) continue;
    for (const line of fm.split(/\r?\n/)) {
      if (ARCHIVE_RELATED.test(line)) {
        violations.push(`${file}: ${line.trim()}`);
      }
    }
  }
  return violations;
}

describe("frontmatter related must not cite plan/archive (DOC-ARCH-001)", () => {
  it("has no related entries under docs/plan/archive/", () => {
    const violations = findArchiveRelatedViolations();
    expect(
      violations,
      `related → gitignored archive (use prose backticks instead):\n${violations.join("\n")}`,
    ).toEqual([]);
  });
});
