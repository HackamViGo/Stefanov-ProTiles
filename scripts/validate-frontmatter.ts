/**
 * @file fails when a project .md file lacks valid document frontmatter.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

import { invokeIfCli } from "./cli/runCheckCli";
import { applyJsonSchemaSubset } from "./frontmatter/applyJsonSchemaSubset";
import { checkOutgoingRelatedBacklinks } from "./frontmatter/checkRelatedBacklinks";
import { isFrontmatterExempt } from "./frontmatter/exemptions";
import {
  defaultSchemasDir,
  loadFrontmatterSchema,
  resolveSchemaPath,
} from "./frontmatter/loadKindSchema";

export { isFrontmatterExempt } from "./frontmatter/exemptions";

/** Options for schema path and two-way related checks. */
export type ValidateFrontmatterOptions = {
  /** Repository root; when set, reciprocal `related` is checked. */
  repoRoot?: string;
  /** Override schemas directory (defaults to `<repoRoot|cwd>/docs/schemas`). */
  schemasDir?: string;
};

/**
 * Lists tracked and untracked non-ignored `.md` paths via git (respects
 * `.gitignore`).
 *
 * @param repoRoot - Repository root.
 * @returns Repo-relative forward-slash paths.
 */
function listProjectMarkdownFiles(repoRoot: string): string[] {
  const out = execFileSync(
    "git",
    ["-C", repoRoot, "ls-files", "-co", "--exclude-standard", "--deduplicate"],
    { encoding: "utf8" },
  );
  return out
    .split("\n")
    .map((line) => line.replace(/\\/g, "/").trim())
    .filter((line) => line.length > 0 && line.endsWith(".md"))
    .filter((rel) => fs.existsSync(path.join(repoRoot, rel)));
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
function parseFrontmatterRecord(
  rel: string,
  text: string,
  push: (message: string) => void,
): Record<string, unknown> | null {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    push("missing YAML frontmatter (expected opening --- block)");
    return null;
  }
  const yamlText = match[1];
  if (yamlText === undefined) {
    push("missing YAML frontmatter body");
    return null;
  }
  let data: unknown;
  try {
    data = parseYaml(yamlText);
  } catch (cause) {
    push(`invalid YAML frontmatter: ${String(cause)}`);
    return null;
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    push("frontmatter must be a YAML mapping");
    return null;
  }
  return data as Record<string, unknown>;
}

function validateFrontmatterSchema(
  rel: string,
  record: Record<string, unknown>,
  options: ValidateFrontmatterOptions,
  push: (message: string) => void,
): boolean {
  const schemasDir =
    options.schemasDir ?? defaultSchemasDir(options.repoRoot ?? process.cwd());
  try {
    const schemaPath = resolveSchemaPath(schemasDir, record["kind"]);
    const schema = loadFrontmatterSchema(schemaPath);
    for (const message of applyJsonSchemaSubset(record, schema)) {
      push(message);
    }
    return true;
  } catch (cause) {
    push(`schema load failed: ${String(cause)}`);
    return false;
  }
}

function validateRelatedBacklinks(
  rel: string,
  record: Record<string, unknown>,
  options: ValidateFrontmatterOptions,
): string[] {
  if (options.repoRoot === undefined) return [];
  const related = record["related"];
  const relatedEntries = Array.isArray(related)
    ? related.filter((item): item is string => typeof item === "string")
    : [];
  if (relatedEntries.length === 0) return [];
  return checkOutgoingRelatedBacklinks(options.repoRoot, rel, relatedEntries);
}

/**
 * Validates YAML front matter for a single markdown document.
 *
 * @param rel - Path relative to the repo root (used in error text).
 * @param text - Full file contents including front matter.
 * @param options - Optional repo root for `related` backlink checks.
 * @returns Validation errors; empty when the document conforms.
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
  const record = parseFrontmatterRecord(rel, text, push);
  if (record === null) return errors;
  if (!validateFrontmatterSchema(rel, record, options, push)) return errors;
  errors.push(...validateRelatedBacklinks(rel, record, options));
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

  for (const rel of listProjectMarkdownFiles(repoRoot)) {
    if (isFrontmatterExempt(rel)) continue;
    checked += 1;
    const absolute = path.join(repoRoot, rel);
    const text = fs.readFileSync(absolute, "utf8");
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

invokeIfCli(import.meta.url, main);
