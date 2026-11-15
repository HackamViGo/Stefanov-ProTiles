/**
 * @file audit gate: tracked markdown relative links must resolve to existing paths.
 */

import { existsSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

import { markdownHrefPaths } from "./markdownHrefPaths";
import {
  listTrackedMarkdownFiles,
  readTrackedMarkdown,
  stripHtmlComments,
} from "./markdownLinkScan";

const REPO_ROOT = process.cwd();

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

function posixPath(pathValue: string): string {
  return pathValue.split(sep).join("/");
}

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
 * Resolves a relative markdown href against the linking file.
 *
 * @param mdRelPath - Markdown path relative to repo root.
 * @param href - Relative link target.
 * @returns Absolute path, or null when the href escapes the repo.
 */
export function resolveMarkdownHref(
  mdRelPath: string,
  href: string,
): string | null {
  const abs = resolve(REPO_ROOT, dirname(mdRelPath), href);
  const rel = relative(REPO_ROOT, abs);
  if (rel.startsWith(`..${sep}`) || rel === "..") {
    return null;
  }
  return abs;
}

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
    const resolved = resolveMarkdownHref(mdRelPath, href);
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

function formatViolations(violations: BrokenMarkdownLinkViolation[]): string {
  return violations.map((v) => `${v.file}: ](${v.href})`).join("\n");
}

describe("tracked markdown relative link existence (DOC-NAV-009)", () => {
  it("resolves relative markdown links to existing files or directories", () => {
    const violations = findBrokenMarkdownLinkViolations();
    expect(
      violations,
      `fix relative paths (missing targets):\n${formatViolations(violations)}`,
    ).toEqual([]);
  });
});
