/**
 * @file audit gate: tracked markdown must not link to gitignored local-only trees.
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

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

const REPO_ROOT = process.cwd();

/**
 * Removes HTML comments so example archive paths in comments do not fail the gate.
 *
 * @param markdown - Raw markdown source.
 * @returns Markdown with HTML comment blocks removed.
 */
export function stripHtmlComments(markdown: string): string {
  return markdown.replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Extracts non-URL markdown link targets from inline `](...)` syntax.
 *
 * @param markdown - Markdown source to scan.
 * @returns Href path strings without fragment or query.
 */
export function markdownHrefPaths(markdown: string): string[] {
  const paths: string[] = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(markdown)) !== null) {
    const href = match[1]?.trim() ?? "";
    if (href.startsWith("http://") || href.startsWith("https://")) continue;
    if (href.startsWith("#")) continue;
    if (href.includes("://")) continue;
    const stripped = (href.split("#")[0] ?? href).split("?")[0] ?? href;
    paths.push(stripped.trim());
  }
  return paths;
}

function posixPath(pathValue: string): string {
  return pathValue.split(sep).join("/");
}

function repoRelativePath(mdRelPath: string, href: string): string {
  const mdDir = dirname(mdRelPath);
  const abs = resolve(REPO_ROOT, mdDir, href);
  const rel = relative(REPO_ROOT, abs);
  if (rel.startsWith(`..${sep}`) || rel === "..") {
    return href.replace(/\\/g, "/");
  }
  return posixPath(rel);
}

function hrefPointsAtLocalOnly(mdRelPath: string, href: string): boolean {
  const normalizedHref = href.replace(/\\/g, "/");
  for (const dir of LOCAL_ONLY_DIRS) {
    if (normalizedHref.includes(dir)) {
      return true;
    }
  }

  const resolved = repoRelativePath(mdRelPath, href);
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
 * Lists tracked `*.md` paths via git.
 *
 * @returns Repo-relative markdown paths registered in the index.
 */
export function listTrackedMarkdownFiles(): string[] {
  const out = execSync("git ls-files '*.md'", { encoding: "utf8" });
  return out
    .trim()
    .split("\n")
    .filter((line) => line.length > 0);
}

/**
 * Full-repo scan of tracked markdown link hygiene (HYGIENE-003 regression).
 *
 * @returns All violations across tracked markdown files.
 */
export function findGitignoredMarkdownLinkViolations(): GitignoredMarkdownLinkViolation[] {
  const violations: GitignoredMarkdownLinkViolation[] = [];
  for (const file of listTrackedMarkdownFiles()) {
    const source = readFileSync(resolve(REPO_ROOT, file), "utf8");
    violations.push(...scanMarkdownGitignoredLinks(file, source));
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
