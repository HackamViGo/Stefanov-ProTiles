/**
 * @file fails when a project .md file lacks valid document frontmatter.
 */

import fs from "node:fs";
import path from "node:path";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  "node_modules",
  "dist",
  "coverage",
  /** Scratch, review, and agent task trees — not project docs. */
  ".tmp",
  ".USER",
  ".scratch",
  ".superpowers",
]);

/** Local-only plan snapshots (root `.gitignore` → `docs/plan/archive/`). */
const DOCS_PLAN_ARCHIVE = "docs/plan/archive/";

const REQUIRED = [
  "kind",
  "id",
  "title",
  "status",
  "created",
  "updated",
] as const;

const KINDS = new Set([
  "index",
  "standard",
  "architecture",
  "decision",
  "component",
  "contract",
  "command",
  "runbook",
]);

const STATUSES = new Set(["draft", "active", "deprecated"]);
const DATE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const ID = /^[a-z0-9-]+$/;
/** @see docs/schemas/decision.schema.yaml — `id` is `ADR-NNNN`, not kebab-case. */
const ADR_ID = /^ADR-[0-9]{4}$/;

/**
 * Returns true when a repo-relative `.md` path is exempt from frontmatter checks.
 *
 * @param rel - Forward-slash path relative to repo root.
 * @returns Whether frontmatter validation is skipped for this path.
 */
export function isFrontmatterExempt(rel: string): boolean {
  if (rel === "AGENTS.md") return true;
  if (rel === "MASTER_PROJECT_AUDIT_BACKLOG.md") return true;
  if (path.basename(rel) === "README.md") return true;
  if (rel === ".cursor" || rel.startsWith(".cursor/")) return true;
  if (rel === ".artefacts" || rel.startsWith(".artefacts/")) return true;
  return (
    rel === DOCS_PLAN_ARCHIVE.slice(0, -1) || rel.startsWith(DOCS_PLAN_ARCHIVE)
  );
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      files.push(...walk(path.join(dir, entry.name)));
    } else {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

/**
 * Validates frontmatter for one markdown file and returns error messages.
 *
 * @param rel - Repo-relative forward-slash path.
 * @param text - Full file body.
 * @returns Issues (empty when valid).
 */
export function validateFrontmatterText(rel: string, text: string): string[] {
  const errors: string[] = [];

  const push = (message: string): void => {
    errors.push(`${rel}: ${message}`);
  };

  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    push("missing YAML frontmatter (expected opening --- block)");
    return errors;
  }
  const yamlText = match[1];
  if (yamlText === undefined) {
    push("missing YAML frontmatter body");
    return errors;
  }

  let data: unknown;
  try {
    data = parseYaml(yamlText);
  } catch (cause) {
    push(`invalid YAML frontmatter: ${String(cause)}`);
    return errors;
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    push("frontmatter must be a YAML mapping");
    return errors;
  }

  const record = data as Record<string, unknown>;

  for (const key of REQUIRED) {
    if (!(key in record)) {
      push(`missing required field "${key}"`);
      continue;
    }
    const value = record[key];
    if (typeof value !== "string" || value.trim().length === 0) {
      push(`field "${key}" must be a non-empty string`);
    }
  }

  const kind = record["kind"];
  if (typeof kind === "string" && !KINDS.has(kind)) {
    push(`invalid kind "${kind}"`);
  }

  const id = record["id"];
  if (typeof id === "string") {
    const kindForId = record["kind"];
    const idOk = ID.test(id) || (kindForId === "decision" && ADR_ID.test(id));
    if (!idOk) {
      push(
        kindForId === "decision"
          ? `invalid id "${id}" (expected kebab-case slug or ADR-NNNN for kind decision)`
          : `invalid id "${id}" (expected kebab-case slug)`,
      );
    }
  }

  const status = record["status"];
  if (typeof status === "string" && !STATUSES.has(status)) {
    push(`invalid status "${status}"`);
  }

  for (const key of ["created", "updated"] as const) {
    const value = record[key];
    if (typeof value === "string" && !DATE.test(value)) {
      push(`invalid ${key} "${value}" (expected YYYY-MM-DD)`);
    }
  }

  if (record["related"] !== undefined && !Array.isArray(record["related"])) {
    push("related must be an array when present");
  }

  return errors;
}

/**
 * Scans the repository for frontmatter violations.
 *
 * @param repoRoot - Repository root.
 * @returns Violation messages and count of checked files.
 */
export function collectFrontmatterIssues(repoRoot: string): {
  checked: number;
  errors: string[];
} {
  const errors: string[] = [];
  let checked = 0;

  for (const file of walk(repoRoot)) {
    if (path.extname(file) !== ".md") continue;
    const rel = path.relative(repoRoot, file).split(path.sep).join("/");
    if (isFrontmatterExempt(rel)) continue;
    checked += 1;
    const text = fs.readFileSync(file, "utf8");
    errors.push(...validateFrontmatterText(rel, text));
  }

  return { checked, errors };
}

/**
 * Exits non-zero when any project `.md` lacks valid frontmatter.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @throws When any non-exempt markdown file fails validation.
 */
export function assertFrontmatter(repoRoot: string = process.cwd()): void {
  const { checked, errors } = collectFrontmatterIssues(repoRoot);
  if (errors.length > 0) {
    throw new Error(`validate-frontmatter:\n${errors.join("\n")}`);
  }
  process.stderr.write(
    `validate-frontmatter: checked ${String(checked)} file(s), 0 failure(s)\n`,
  );
}

function main(): void {
  const repoRoot = process.cwd();
  const { checked, errors } = collectFrontmatterIssues(repoRoot);
  process.stderr.write(
    `validate-frontmatter: checked ${String(checked)} file(s), ${String(errors.length)} failure(s)\n`,
  );
  if (errors.length > 0) {
    for (const error of errors) process.stderr.write(`${error}\n`);
    process.exit(1);
  }
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
