/**
 * @file after vitest --coverage, fail when enforced files are below the line floor.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { pathMatchesGlob } from "./globMatch";

const POLICY_PATH = join("coverage-policy.json");
const DEFAULT_SUMMARY = join("coverage", "coverage-summary.json");

type CoveragePolicy = {
  floorPercent: number;
  /** Optional higher floor for enforced script paths (see scriptIncludeGlobs). */
  scriptFloorPercent?: number;
  /** Globs that use scriptFloorPercent when configured. */
  scriptIncludeGlobs?: string[];
  includeGlobs: string[];
  excludeGlobs: string[];
};

type IstanbulSummary = Record<
  string,
  { lines: { total: number; covered: number; skipped: number; pct: number } }
>;

function fail(message: string): never {
  console.error(`check-coverage-floor: ${message}`);
  process.exit(1);
}

function rootFromIncludeGlob(glob: string): string {
  const star = glob.indexOf("*");
  if (star === -1) {
    const slash = glob.lastIndexOf("/");
    return slash === -1 ? "." : glob.slice(0, slash);
  }
  const prefix = glob.slice(0, star);
  const slash = prefix.lastIndexOf("/");
  return slash === -1
    ? prefix.replace(/\/$/, "") || "."
    : prefix.slice(0, slash);
}

function loadPolicy(repoRoot: string): CoveragePolicy {
  const full = join(repoRoot, POLICY_PATH);
  if (!existsSync(full)) fail(`missing ${POLICY_PATH}`);
  const policy = JSON.parse(readFileSync(full, "utf8")) as CoveragePolicy;
  if (
    policy.scriptFloorPercent !== undefined &&
    policy.scriptIncludeGlobs === undefined
  ) {
    policy.scriptIncludeGlobs = [
      "scripts/check-*.ts",
      "scripts/content-audit/*.ts",
    ];
  }
  return policy;
}

function floorForFile(policy: CoveragePolicy, repoRelative: string): number {
  const scriptGlobs = policy.scriptIncludeGlobs;
  if (
    policy.scriptFloorPercent !== undefined &&
    scriptGlobs !== undefined &&
    scriptGlobs.some((g) => pathMatchesGlob(repoRelative, g))
  ) {
    return policy.scriptFloorPercent;
  }
  return policy.floorPercent;
}

function walkTypeScript(repoRoot: string, dir: string, acc: string[]): void {
  const full = join(repoRoot, dir);
  if (!existsSync(full)) return;
  for (const entry of readdirSync(full, { withFileTypes: true })) {
    const path = join(full, entry.name);
    if (entry.isDirectory()) {
      walkTypeScript(repoRoot, relative(repoRoot, path), acc);
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      acc.push(relative(repoRoot, path).replace(/\\/g, "/"));
    }
  }
}

/**
 * Lists enforced source paths from coverage-policy.json globs.
 *
 * @param repoRoot - Repository root.
 * @param policy - Coverage policy document.
 * @returns Repo-relative paths subject to the line floor.
 */
export function listEnforcedFiles(
  repoRoot: string,
  policy: CoveragePolicy,
): string[] {
  const candidates: string[] = [];
  const roots = new Set(policy.includeGlobs.map((glob) => rootFromIncludeGlob(glob)));
  for (const root of roots) {
    walkTypeScript(repoRoot, root, candidates);
  }

  const unique = [...new Set(candidates)];
  return unique.filter((path) => {
    if (policy.excludeGlobs.some((g) => pathMatchesGlob(path, g))) return false;
    return policy.includeGlobs.some((g) => pathMatchesGlob(path, g));
  });
}

function linePctForFile(
  summary: IstanbulSummary,
  repoRelative: string,
): number {
  const key = Object.keys(summary).find(
    (entry) => entry.replace(/\\/g, "/").endsWith(repoRelative),
  );
  if (!key) return 0;
  const row = summary[key];
  return row?.lines.pct ?? 0;
}

/** Enforced file below the configured coverage floor. */
export type CoverageShortfall = {
  /** Repo-relative source path. */
  file: string;
  /** Observed line coverage percent. */
  pct: number;
  /** Required minimum percent. */
  floor: number;
};

/**
 * Compares Istanbul summary against enforced file list.
 *
 * @param repoRoot - Repository root.
 * @param summaryPath - Path to coverage-summary.json.
 * @returns Files below the configured floor, sorted by path.
 */
export function findCoverageShortfalls(
  repoRoot: string,
  summaryPath: string = DEFAULT_SUMMARY,
): CoverageShortfall[] {
  const policy = loadPolicy(repoRoot);
  const summaryFull = join(repoRoot, summaryPath);
  if (!existsSync(summaryFull)) {
    fail(
      `missing ${summaryPath} — run pnpm run test:coverage before check-coverage-floor`,
    );
  }
  const summary = JSON.parse(readFileSync(summaryFull, "utf8")) as IstanbulSummary;
  const enforced = listEnforcedFiles(repoRoot, policy);
  const shortfalls: CoverageShortfall[] = [];

  for (const file of enforced) {
    const pct = linePctForFile(summary, file);
    const floor = floorForFile(policy, file);
    if (pct + 1e-6 < floor) {
      shortfalls.push({ file, pct, floor });
    }
  }

  return shortfalls.sort((a, b) => a.file.localeCompare(b.file));
}

/**
 * Exits non-zero when any enforced file is below the configured floor.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertCoverageFloor(repoRoot: string = process.cwd()): void {
  const shortfalls = findCoverageShortfalls(repoRoot);
  if (shortfalls.length > 0) {
    const lines = shortfalls
      .map(
        (s) =>
          `${s.file}: ${s.pct.toFixed(1)}% < ${String(s.floor)}%`,
      )
      .join("\n");
    fail(`line coverage below floor:\n${lines}`);
  }
}

function main(): void {
  assertCoverageFloor();
  process.stderr.write("check-coverage-floor: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
