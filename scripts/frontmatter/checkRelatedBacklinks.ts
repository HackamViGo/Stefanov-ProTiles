/**
 * @file Two-way `related` checks for markdown frontmatter (mirrors check-tsdoc).
 */

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

import { isFrontmatterExempt } from "./exemptions";

/**
 * Reads `related` string entries from a markdown file's YAML frontmatter.
 *
 * @param docAbs - Absolute path to the markdown file.
 * @returns Related path entries (empty when absent or invalid).
 */
export function readRelatedEntries(docAbs: string): string[] {
  if (!fs.existsSync(docAbs)) return [];
  const text = fs.readFileSync(docAbs, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return [];
  const yamlText = match[1];
  if (yamlText === undefined) return [];
  let parsed: unknown;
  try {
    parsed = parseYaml(yamlText);
  } catch {
    return [];
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return [];
  }
  const related = (parsed as { related?: unknown }).related;
  return Array.isArray(related)
    ? related.filter((item): item is string => typeof item === "string")
    : [];
}

/**
 * Resolves a related entry relative to the source document, staying in-repo.
 *
 * @param repoRoot - Repository root.
 * @param fromDocAbs - Absolute path of the source document.
 * @param entry - Relative related entry from frontmatter.
 * @returns Absolute target path, or null when outside the repo.
 */
export function resolveRelatedPath(
  repoRoot: string,
  fromDocAbs: string,
  entry: string,
): string | null {
  const resolved = path.normalize(path.join(path.dirname(fromDocAbs), entry));
  const rootResolved = path.resolve(repoRoot);
  if (!path.resolve(resolved).startsWith(rootResolved)) return null;
  return resolved;
}

/**
 * Repo-relative forward-slash path.
 *
 * @param repoRoot - Repository root.
 * @param abs - Absolute path.
 * @returns Forward-slash relative path.
 */
function toRepoRel(repoRoot: string, abs: string): string {
  return path.relative(repoRoot, abs).split(path.sep).join("/");
}

/**
 * Returns true when `docAbs` lists a related entry that resolves to `targetDocAbs`.
 *
 * @param repoRoot - Repository root.
 * @param docAbs - Document whose `related` list is searched.
 * @param targetDocAbs - Absolute path that must appear in related.
 * @returns Whether a reciprocal related entry exists.
 */
export function relatedIncludesDocument(
  repoRoot: string,
  docAbs: string,
  targetDocAbs: string,
): boolean {
  const targetRel = toRepoRel(repoRoot, targetDocAbs);
  return readRelatedEntries(docAbs).some((entry) => {
    const resolved = resolveRelatedPath(repoRoot, docAbs, entry);
    return resolved !== null && toRepoRel(repoRoot, resolved) === targetRel;
  });
}

/**
 * Checks outgoing `related` entries on one document for reciprocal backlinks.
 *
 * Mirrors `checkRelatedBacklinks` in `scripts/check-tsdoc.ts`: only `.md`
 * targets; skip {@link isFrontmatterExempt} targets; report missing files and
 * one-way links.
 *
 * @param repoRoot - Repository root.
 * @param fromRel - Repo-relative path of the source document.
 * @param related - Related entries from the source frontmatter.
 * @returns Violation messages prefixed with `fromRel`.
 */
export function checkOutgoingRelatedBacklinks(
  repoRoot: string,
  fromRel: string,
  related: string[],
): string[] {
  const errors: string[] = [];
  const fromAbs = path.join(repoRoot, fromRel);

  for (const entry of related) {
    const targetAbs = resolveRelatedPath(repoRoot, fromAbs, entry);
    if (targetAbs === null) continue;
    const targetRel = toRepoRel(repoRoot, targetAbs);
    if (!targetRel.endsWith(".md")) continue;
    if (isFrontmatterExempt(targetRel)) continue;
    if (!fs.existsSync(targetAbs)) {
      errors.push(`${fromRel}: related document not found: ${entry}`);
      continue;
    }
    if (fromRel === targetRel) continue;
    if (!relatedIncludesDocument(repoRoot, targetAbs, fromAbs)) {
      errors.push(
        `${fromRel}: related ${entry} has no related back to ${fromRel}`,
      );
    }
  }

  return errors;
}
