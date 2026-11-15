/**
 * @file audit gate: tracked markdown must not link to gitignored local-only trees.
 */

import { describe, expect, it } from "vitest";

import { markdownHrefPaths } from "./markdownHrefPaths";
import {
  listTrackedMarkdownFiles,
  readTrackedMarkdown,
  repoRelativeMarkdownHref,
  stripHtmlComments,
} from "./markdownLinkScan";

/** Repo roots that must stay out of git (see root .gitignore and gitignorePolicy.test.ts). */
export const LOCAL_ONLY_DIRS = [
  ".agent/",
  ".artefacts/",
  ".cursor/",
  ".scratch/",
  ".tmp/",
  ".USER/",
  ".vercel/",
  ".vscode/",
  "coverage/",
  "docs/plan/archive/",
] as const;

export { listTrackedMarkdownFiles, stripHtmlComments };

function hrefPointsAtLocalOnly(mdRelPath: string, href: string): boolean {
  const normalizedHref = href.replace(/\\/g, "/");
  for (const dir of LOCAL_ONLY_DIRS) {
    if (normalizedHref.includes(dir)) {
      return true;
    }
  }

  const resolved = repoRelativeMarkdownHref(mdRelPath, href);
  for (const dir of LOCAL_ONLY_DIRS) {
    const dirTrimmed = dir.endsWith("/") ? dir.slice(0, -1) : dir;
    if (resolved === dirTrimmed || resolved.startsWith(dir)) {
      return true;
    }
  }
  return false;
}

/** One tracked markdown file linking into a gitignored local-only tree. */
export type GitignoredMarkdownLinkViolation = {
  /** Tracked path relative to repo root. */
  file: string;
  /** Markdown link target that resolves under a local-only prefix. */
  href: string;
};

/**
 * Scans one markdown file's content for links into local-only trees.
 *
 * @param mdRelPath - Markdown path relative to repo root.
 * @param rawMarkdown - File contents before hygiene fixes.
 * @returns Violations found in that file, if any.
 */
export function scanMarkdownGitignoredLinks(
  mdRelPath: string,
  rawMarkdown: string,
): GitignoredMarkdownLinkViolation[] {
  const markdown = stripHtmlComments(rawMarkdown);
  const violations: GitignoredMarkdownLinkViolation[] = [];
  for (const href of markdownHrefPaths(markdown)) {
    if (hrefPointsAtLocalOnly(mdRelPath, href)) {
      violations.push({ file: mdRelPath, href });
    }
  }
  return violations;
}

/**
 * Full-repo scan of tracked markdown link hygiene (HYGIENE-003 regression).
 *
 * @returns All violations across tracked markdown files.
 */
export function findGitignoredMarkdownLinkViolations(): GitignoredMarkdownLinkViolation[] {
  const violations: GitignoredMarkdownLinkViolation[] = [];
  for (const file of listTrackedMarkdownFiles()) {
    violations.push(
      ...scanMarkdownGitignoredLinks(file, readTrackedMarkdown(file)),
    );
  }
  return violations;
}

function formatViolations(
  violations: GitignoredMarkdownLinkViolation[],
): string {
  return violations.map((v) => `${v.file}: ](${v.href})`).join("\n");
}

describe("gitignored markdown link hygiene (HYGIENE-003)", () => {
  it("does not markdown-link into local-only gitignored directories", () => {
    const violations = findGitignoredMarkdownLinkViolations();
    expect(
      violations,
      `replace with backtick paths or tracked docs; do not link gitignored trees:\n${formatViolations(violations)}`,
    ).toEqual([]);
  });
});
