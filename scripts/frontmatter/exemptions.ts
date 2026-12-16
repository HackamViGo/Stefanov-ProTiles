/**
 * @file Paths exempt from project markdown frontmatter validation.
 */

import path from "node:path";

/** Local-only plan snapshots (root `.gitignore` → `docs/plan/archive/`). */
const DOCS_PLAN_ARCHIVE = "docs/plan/archive/";

/** Superpowers specs and plans: working documents written by the skills. */
const DOCS_SUPERPOWERS = "docs/superpowers/";

/** Page rules, designs and plans (ADR-0038). */
const DOCS_PAGES = "docs/pages/";

/**
 * Returns true when a repo-relative `.md` path is exempt from frontmatter checks.
 *
 * @param rel - Forward-slash path relative to repo root.
 * @returns Whether frontmatter validation is skipped for this path.
 */
export function isFrontmatterExempt(rel: string): boolean {
  if (rel === "AGENTS.md") return true;
  if (path.basename(rel) === "README.md") return true;
  // Claude Code skills and subagents need their own frontmatter format.
  if (rel === ".claude" || rel.startsWith(".claude/")) return true;
  if (rel === ".artefacts" || rel.startsWith(".artefacts/")) return true;
  if (rel.startsWith(DOCS_PAGES)) return true;
  if (
    rel === DOCS_SUPERPOWERS.slice(0, -1) ||
    rel.startsWith(DOCS_SUPERPOWERS)
  ) {
    return true;
  }
  return (
    rel === DOCS_PLAN_ARCHIVE.slice(0, -1) || rel.startsWith(DOCS_PLAN_ARCHIVE)
  );
}
