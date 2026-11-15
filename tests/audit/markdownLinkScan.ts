/**
 * @file Shared helpers for scanning tracked markdown link hygiene.
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";

const REPO_ROOT = process.cwd();

/**
 * Removes HTML comments so example paths in comments do not fail gates.
 *
 * @param markdown - Raw markdown source.
 * @returns Markdown with HTML comment blocks removed.
 */
export function stripHtmlComments(markdown: string): string {
  return markdown.replace(/<!--[\s\S]*?-->/g, "");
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

function posixPath(pathValue: string): string {
  return pathValue.split(sep).join("/");
}

/**
 * Resolves a relative markdown href to a repo-relative posix path when inside the repo.
 *
 * @param mdRelPath - Markdown path relative to repo root.
 * @param href - Relative link target.
 * @returns Repo-relative posix path, or the raw href when outside the repo.
 */
export function repoRelativeMarkdownHref(
  mdRelPath: string,
  href: string,
): string {
  const mdDir = dirname(mdRelPath);
  const abs = resolve(REPO_ROOT, mdDir, href);
  const rel = relative(REPO_ROOT, abs);
  if (rel.startsWith(`..${sep}`) || rel === "..") {
    return href.replace(/\\/g, "/");
  }
  return posixPath(rel);
}

/**
 * Reads a tracked markdown file from the repo root.
 *
 * @param mdRelPath - Path relative to repo root.
 * @returns File contents.
 */
export function readTrackedMarkdown(mdRelPath: string): string {
  return readFileSync(resolve(REPO_ROOT, mdRelPath), "utf8");
}
