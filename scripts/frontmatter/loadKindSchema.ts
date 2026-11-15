/**
 * @file Loads kind-specific or base document frontmatter schemas from YAML.
 */

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

import type { JsonSchemaSubset } from "./applyJsonSchemaSubset";

const schemaCache = new Map<string, JsonSchemaSubset>();

/**
 * Resolves the schemas directory under a repo root.
 *
 * @param repoRoot - Repository root (or cwd when omitted).
 * @returns Absolute path to `docs/schemas`.
 */
export function defaultSchemasDir(repoRoot: string = process.cwd()): string {
  return path.join(repoRoot, "docs", "schemas");
}

/**
 * Picks `docs/schemas/<kind>.schema.yaml` when present, else `document.schema.yaml`.
 *
 * @param schemasDir - Absolute path to `docs/schemas`.
 * @param kind - Frontmatter `kind` value (may be missing or unknown).
 * @returns Absolute schema file path.
 */
export function resolveSchemaPath(schemasDir: string, kind: unknown): string {
  if (typeof kind === "string" && kind.length > 0) {
    const kindPath = path.join(schemasDir, `${kind}.schema.yaml`);
    if (fs.existsSync(kindPath)) {
      return kindPath;
    }
  }
  return path.join(schemasDir, "document.schema.yaml");
}

/**
 * Loads and caches a frontmatter JSON Schema subset from YAML.
 *
 * @param schemaPath - Absolute path to a `*.schema.yaml` file.
 * @returns Parsed schema object.
 * @throws When the file is missing or not a mapping.
 */
export function loadFrontmatterSchema(schemaPath: string): JsonSchemaSubset {
  const cached = schemaCache.get(schemaPath);
  if (cached !== undefined) {
    return cached;
  }
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`frontmatter schema missing: ${schemaPath}`);
  }
  const raw: unknown = parseYaml(fs.readFileSync(schemaPath, "utf8"));
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error(`frontmatter schema must be a mapping: ${schemaPath}`);
  }
  const schema = raw as JsonSchemaSubset;
  schemaCache.set(schemaPath, schema);
  return schema;
}

/**
 * Clears the in-memory schema cache (tests only).
 */
export function clearFrontmatterSchemaCache(): void {
  schemaCache.clear();
}
