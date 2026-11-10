/**
 * @file fails when a project .md file lacks valid document frontmatter.
 */

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const errors: string[] = [];

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  "node_modules",
  "dist",
  "coverage",
  /** Scratch / review trees — not project docs; may contain third-party SKILL.md without doc frontmatter. */
  ".tmp",
  ".USER",
  ".scratch",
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

let checked = 0;

for (const file of walk(root)) {
  if (path.extname(file) !== ".md") continue;
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (isExempt(rel)) continue;
  checked += 1;
  validateFile(rel, file);
}

process.stderr.write(
  `validate-frontmatter: checked ${String(checked)} file(s), ${String(errors.length)} failure(s)\n`,
);

if (errors.length > 0) {
  for (const error of errors) process.stderr.write(`${error}\n`);
  process.exit(1);
}

function isExempt(rel: string): boolean {
  if (rel === "AGENTS.md") return true;
  if (path.basename(rel) === "README.md") return true;
  if (rel === ".cursor" || rel.startsWith(".cursor/")) return true;
  if (rel === ".artefacts" || rel.startsWith(".artefacts/")) return true;
  return rel === DOCS_PLAN_ARCHIVE.slice(0, -1) || rel.startsWith(DOCS_PLAN_ARCHIVE);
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

function validateFile(rel: string, abs: string): void {
  const text = fs.readFileSync(abs, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    fail(rel, "missing YAML frontmatter (expected opening --- block)");
    return;
  }
  const yamlText = match[1];
  if (yamlText === undefined) {
    fail(rel, "missing YAML frontmatter body");
    return;
  }

  let data: unknown;
  try {
    data = parseYaml(yamlText);
  } catch (cause) {
    fail(rel, `invalid YAML frontmatter: ${String(cause)}`);
    return;
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail(rel, "frontmatter must be a YAML mapping");
    return;
  }

  const record = data as Record<string, unknown>;

  for (const key of REQUIRED) {
    if (!(key in record)) {
      fail(rel, `missing required field "${key}"`);
      continue;
    }
    const value = record[key];
    if (typeof value !== "string" || value.trim().length === 0) {
      fail(rel, `field "${key}" must be a non-empty string`);
    }
  }

  const kind = record["kind"];
  if (typeof kind === "string" && !KINDS.has(kind)) {
    fail(rel, `invalid kind "${kind}"`);
  }

  const id = record["id"];
  if (typeof id === "string") {
    const kindForId = record["kind"];
    const idOk = ID.test(id) || (kindForId === "decision" && ADR_ID.test(id));
    if (!idOk) {
      fail(
        rel,
        kindForId === "decision"
          ? `invalid id "${id}" (expected kebab-case slug or ADR-NNNN for kind decision)`
          : `invalid id "${id}" (expected kebab-case slug)`,
      );
    }
  }

  const status = record["status"];
  if (typeof status === "string" && !STATUSES.has(status)) {
    fail(rel, `invalid status "${status}"`);
  }

  for (const key of ["created", "updated"] as const) {
    const value = record[key];
    if (typeof value === "string" && !DATE.test(value)) {
      fail(rel, `invalid ${key} "${value}" (expected YYYY-MM-DD)`);
    }
  }

  if (record["related"] !== undefined && !Array.isArray(record["related"])) {
    fail(rel, "related must be an array when present");
  }
}

function fail(rel: string, message: string): void {
  errors.push(`${rel}: ${message}`);
}
