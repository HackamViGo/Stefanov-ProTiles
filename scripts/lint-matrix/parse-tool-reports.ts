/**
 * @file Pure parsers for real linter/tool reports used by the coverage matrix.
 */

import { relative } from "node:path";

/**
 * Normalizes an absolute or repo-relative path to repo-relative with `/`.
 *
 * @param repoRoot - Absolute repository root.
 * @param filePath - Absolute or relative path from a tool report.
 * @returns Repo-relative path, or null when outside the repo.
 */
export function toRepoRelative(
  repoRoot: string,
  filePath: string,
): string | null {
  const root = repoRoot.replace(/\\/g, "/").replace(/\/$/, "");
  const raw = filePath.replace(/\\/g, "/");
  if (raw.startsWith(root + "/") || raw === root) {
    const rel = relative(root, raw).replace(/\\/g, "/");
    if (rel.startsWith("..")) return null;
    return rel;
  }
  if (raw.startsWith("/") || /^[A-Za-z]:\//.test(raw)) {
    return null;
  }
  return raw.replace(/^\.\//, "");
}

/**
 * Parses ESLint JSON (`eslint -f json`) into repo-relative file paths.
 *
 * @param repoRoot - Absolute repository root.
 * @param jsonText - ESLint JSON stdout.
 * @returns Paths ESLint actually reported (including clean files).
 * @throws When `jsonText` is not a JSON array.
 */
export function parseEslintJsonReport(
  repoRoot: string,
  jsonText: string,
): string[] {
  const data = JSON.parse(jsonText) as Array<{ filePath?: string }>;
  if (!Array.isArray(data)) {
    throw new Error("eslint JSON report must be an array");
  }
  const out: string[] = [];
  for (const row of data) {
    if (typeof row.filePath !== "string") continue;
    const rel = toRepoRelative(repoRoot, row.filePath);
    if (rel) out.push(rel);
  }
  return [...new Set(out)].sort();
}

/**
 * Parses Stylelint JSON (`stylelint -f json`) into repo-relative paths.
 *
 * @param repoRoot - Absolute repository root.
 * @param jsonText - Stylelint JSON stdout.
 * @returns Paths Stylelint reported.
 * @throws When `jsonText` is not a JSON array.
 */
export function parseStylelintJsonReport(
  repoRoot: string,
  jsonText: string,
): string[] {
  const data = JSON.parse(jsonText) as Array<{ source?: string }>;
  if (!Array.isArray(data)) {
    throw new Error("stylelint JSON report must be an array");
  }
  const out: string[] = [];
  for (const row of data) {
    if (typeof row.source !== "string") continue;
    const rel = toRepoRelative(repoRoot, row.source);
    if (rel) out.push(rel);
  }
  return [...new Set(out)].sort();
}

/**
 * Parses `tsc --listFiles` stdout into repo `.ts`/`.tsx` paths (excludes node_modules).
 *
 * @param repoRoot - Absolute repository root.
 * @param listFilesText - tsc --listFiles output.
 * @returns Tracked-style repo-relative TS paths from the program.
 */
export function parseTscListFiles(
  repoRoot: string,
  listFilesText: string,
): string[] {
  const out: string[] = [];
  for (const line of listFilesText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const rel = toRepoRelative(repoRoot, trimmed);
    if (!rel) continue;
    if (rel.includes("node_modules/")) continue;
    if (!/\.tsx?$/.test(rel)) continue;
    out.push(rel);
  }
  return [...new Set(out)].sort();
}

/**
 * Parses dependency-cruiser JSON (`--output-type json`) module sources.
 *
 * @param repoRoot - Absolute repository root.
 * @param jsonText - depcruise JSON.
 * @returns Module source paths under the repo.
 * @throws When `modules` is missing or not an array.
 */
export function parseDepcruiseJson(
  repoRoot: string,
  jsonText: string,
): string[] {
  const data = JSON.parse(jsonText) as {
    modules?: Array<{ source?: string }>;
  };
  const modules = data.modules;
  if (!Array.isArray(modules)) {
    throw new Error("depcruise JSON missing modules[]");
  }
  const out: string[] = [];
  for (const mod of modules) {
    if (typeof mod.source !== "string") continue;
    const rel = toRepoRelative(repoRoot, mod.source);
    if (!rel) continue;
    if (rel.includes("node_modules/")) continue;
    out.push(rel);
  }
  return [...new Set(out)].sort();
}

/**
 * Parses jscpd JSON report into per-file paths that were analyzed.
 *
 * @param repoRoot - Absolute repository root.
 * @param jsonText - jscpd JSON report body.
 * @returns Paths present in jscpd statistics (not invented from extensions).
 */
export function parseJscpdJson(repoRoot: string, jsonText: string): string[] {
  const data = JSON.parse(jsonText) as {
    statistics?: {
      formats?: Record<string, { sources?: Record<string, unknown> }>;
    };
    duplicates?: Array<{
      firstFile?: { name?: string };
      secondFile?: { name?: string };
    }>;
  };
  const out = new Set<string>();
  const formats = data.statistics?.formats;
  if (formats && typeof formats === "object") {
    for (const format of Object.values(formats)) {
      const sources = format.sources;
      // jscpd 5.4.x may emit `sources` as an aggregate count (number), not a map.
      if (!sources || typeof sources !== "object" || Array.isArray(sources)) {
        continue;
      }
      for (const sourcePath of Object.keys(sources)) {
        const rel = toRepoRelative(repoRoot, sourcePath);
        if (rel) out.add(rel);
      }
    }
  }
  for (const dup of data.duplicates ?? []) {
    for (const side of [dup.firstFile?.name, dup.secondFile?.name]) {
      if (typeof side !== "string") continue;
      const rel = toRepoRelative(repoRoot, side);
      if (rel) out.add(rel);
    }
  }
  return [...out].sort();
}

/**
 * Returns true when tool output indicates a quiet empty/ignore failure.
 *
 * @param output - Combined stdout/stderr from the tool.
 * @returns True when coverage must be rejected.
 */
export function outputIndicatesNoMatchingFiles(output: string): boolean {
  return /No matching files found/i.test(output);
}
