/**
 * @file audit gate: tracked markdown relative links must resolve to existing paths.
 */

import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { markdownHrefPaths } from "./markdownHrefPaths";
import {
  formatMarkdownLinkViolations,
  listTrackedMarkdownFiles,
  posixPath,
  readTrackedMarkdown,
  resolveMarkdownHrefAbs,
  stripHtmlComments,
} from "./markdownLinkScan";

/**
 * Skip gitignored archive trees and historical axis reports (agent UUID cites).
 */
const EXCLUDED_PREFIXES = [
  "docs/plan/archive/",
  "docs/plan/axis-prompts/",
] as const;

/** Bare UUID hrefs are agent-transcript cites, not filesystem paths. */
const BARE_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function shouldScan(mdRelPath: string): boolean {
  const posix = posixPath(mdRelPath);
  return !EXCLUDED_PREFIXES.some(
    (prefix) => posix === prefix.slice(0, -1) || posix.startsWith(prefix),
  );
}

function isSiteAbsolutePath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

function isSkippableHref(href: string): boolean {
  if (!href) return true;
  if (isSiteAbsolutePath(href)) return true;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return true;
  if (BARE_UUID.test(href)) return true;
  return false;
}

/** One tracked markdown file with a relative link that does not exist on disk. */
export type BrokenMarkdownLinkViolation = {
  /** Tracked path relative to repo root. */
  file: string;
  /** Markdown link target that does not resolve. */
  href: string;
  /** Resolved absolute path that was checked. */
  resolved: string;
};

/**
 * Scans one markdown file for relative links whose targets are missing.
 *
 * @param mdRelPath - Markdown path relative to repo root.
 * @param rawMarkdown - File contents.
 * @returns Violations for that file.
 */
export function scanBrokenMarkdownLinks(
  mdRelPath: string,
  rawMarkdown: string,
): BrokenMarkdownLinkViolation[] {
  const markdown = stripHtmlComments(rawMarkdown);
  const violations: BrokenMarkdownLinkViolation[] = [];
  for (const href of markdownHrefPaths(markdown)) {
    if (isSkippableHref(href)) continue;
    const resolved = resolveMarkdownHrefAbs(mdRelPath, href);
    if (resolved === null) continue;
    if (!existsSync(resolved)) {
      violations.push({ file: mdRelPath, href, resolved });
      continue;
    }
    try {
      const stats = statSync(resolved);
      if (!stats.isFile() && !stats.isDirectory()) {
        violations.push({ file: mdRelPath, href, resolved });
      }
    } catch {
      violations.push({ file: mdRelPath, href, resolved });
    }
  }
  return violations;
}

/**
 * Full-repo scan of tracked markdown relative link existence (DOC-NAV-009).
 *
 * @returns All broken-link violations across tracked markdown files.
 */
export function findBrokenMarkdownLinkViolations(): BrokenMarkdownLinkViolation[] {
  const violations: BrokenMarkdownLinkViolation[] = [];
  for (const file of listTrackedMarkdownFiles()) {
    if (!shouldScan(file)) continue;
    violations.push(
      ...scanBrokenMarkdownLinks(file, readTrackedMarkdown(file)),
    );
  }
  return violations;
}

export { resolveMarkdownHrefAbs as resolveMarkdownHref };

describe("tracked markdown relative link existence (DOC-NAV-009)", () => {
  it("resolves relative markdown links to existing files or directories", () => {
    const violations = findBrokenMarkdownLinkViolations();
    expect(
      violations,
      `fix relative paths (missing targets):\n${formatMarkdownLinkViolations(violations)}`,
    ).toEqual([]);
  });
});
