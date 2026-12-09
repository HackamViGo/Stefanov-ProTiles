/**
 * @file Paths exempt from project markdown frontmatter validation.
 */

import path from "node:path";

/** Local-only plan snapshots (root `.gitignore` → `docs/plan/archive/`). */
const DOCS_PLAN_ARCHIVE = "docs/plan/archive/";

/** Matt Pocock skills config under `docs/agents/` (seed templates, not project docs). */
const DOCS_AGENTS = "docs/agents/";

/**
 * Returns true when a repo-relative `.md` path is exempt from frontmatter checks.
 *
 * @param rel - Forward-slash path relative to repo root.
 * @returns Whether frontmatter validation is skipped for this path.
 */
export function isFrontmatterExempt(rel: string): boolean {
  if (rel === "AGENTS.md") return true;
  if (path.basename(rel) === "README.md") return true;
  if (rel === ".cursor" || rel.startsWith(".cursor/")) return true;
  // Claude Code skills and subagents need their own frontmatter format.
  if (rel === ".claude" || rel.startsWith(".claude/")) return true;
  if (rel === ".artefacts" || rel.startsWith(".artefacts/")) return true;
  if (rel === DOCS_AGENTS.slice(0, -1) || rel.startsWith(DOCS_AGENTS)) {
    return true;
  }
  return (
    rel === DOCS_PLAN_ARCHIVE.slice(0, -1) || rel.startsWith(DOCS_PLAN_ARCHIVE)
  );
}
