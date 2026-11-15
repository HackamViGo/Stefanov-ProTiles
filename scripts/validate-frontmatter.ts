/**
 * @file fails when a project .md file lacks valid document frontmatter.
 */

import fs from "node:fs";
import path from "node:path";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

import { applyJsonSchemaSubset } from "./frontmatter/applyJsonSchemaSubset";
import { checkOutgoingRelatedBacklinks } from "./frontmatter/checkRelatedBacklinks";
import { isFrontmatterExempt } from "./frontmatter/exemptions";
import {
  defaultSchemasDir,
  loadFrontmatterSchema,
  resolveSchemaPath,
} from "./frontmatter/loadKindSchema";

export { isFrontmatterExempt } from "./frontmatter/exemptions";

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

/** Options for schema path and two-way related checks. */
export type ValidateFrontmatterOptions = {
  /** Repository root; when set, reciprocal `related` is checked. */
  repoRoot?: string;
  /** Override schemas directory (defaults to `<repoRoot|cwd>/docs/schemas`). */
  schemasDir?: string;
};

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
 * Applies `docs/schemas/<kind>.schema.yaml` when that file exists, otherwise
 * `document.schema.yaml`. When `options.repoRoot` is set, also checks that
 * outgoing `.md` `related` entries have reciprocal backlinks.
 *
 * @param rel - Repo-relative forward-slash path.
 * @param text - Full file body.
 * @param options - Schema directory and optional related check root.
 * @returns Issues (empty when valid).
 */
export function validateFrontmatterText(
  rel: string,
  text: string,
  options: ValidateFrontmatterOptions = {},
): string[] {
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
  const schemasDir =
    options.schemasDir ?? defaultSchemasDir(options.repoRoot ?? process.cwd());

  try {
    const schemaPath = resolveSchemaPath(schemasDir, record["kind"]);
    const schema = loadFrontmatterSchema(schemaPath);
    for (const message of applyJsonSchemaSubset(record, schema)) {
      push(message);
    }
  } catch (cause) {
    push(`schema load failed: ${String(cause)}`);
    return errors;
  }

  if (options.repoRoot !== undefined) {
    const related = record["related"];
    const relatedEntries = Array.isArray(related)
      ? related.filter((item): item is string => typeof item === "string")
      : [];
    if (relatedEntries.length > 0) {
      errors.push(
        ...checkOutgoingRelatedBacklinks(options.repoRoot, rel, relatedEntries),
      );
    }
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
  const schemasDir = defaultSchemasDir(repoRoot);

  for (const file of walk(repoRoot)) {
    if (path.extname(file) !== ".md") continue;
    const rel = path.relative(repoRoot, file).split(path.sep).join("/");
    if (isFrontmatterExempt(rel)) continue;
    checked += 1;
    const text = fs.readFileSync(file, "utf8");
    errors.push(
      ...validateFrontmatterText(rel, text, { repoRoot, schemasDir }),
    );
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
