/**
 * @file Fails when it()/expect() counts drop vs HEAD for any Vitest test file under tests/.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { invokeIfCli, runCheckMain } from "./cli/runCheckCli";
import { walkDirectory } from "./cli/walkDirectory";

const IT_RE = /\bit\s*\(/g;
const EXPECT_RE = /\bexpect\s*\(/g;

/** Count of Vitest `it(` and `expect(` calls in one source file. */
export type AssertionCounts = {
  /** Number of `it(` occurrences. */
  it: number;
  /** Number of `expect(` occurrences. */
  expect: number;
};

/** One test file whose assertion counts fell below HEAD. */
export type AssertionFloorDrop = {
  /** Repo-relative Vitest path under `tests/`. */
  path: string;
  /** Assertion counts on HEAD. */
  head: AssertionCounts;
  /** Assertion counts on disk. */
  disk: AssertionCounts;
  /** Whether the file was deleted or only counts dropped. */
  reason: "deleted" | "counts-dropped";
};

/**
 * Counts `it(` and `expect(` occurrences in TypeScript test source.
 *
 * @param source - File text.
 * @returns Assertion counts.
 */
export function countAssertions(source: string): AssertionCounts {
  const itMatches = source.match(IT_RE);
  const expectMatches = source.match(EXPECT_RE);
  return {
    it: itMatches?.length ?? 0,
    expect: expectMatches?.length ?? 0,
  };
}

/**
 * Lists repo-relative `tests/**.test.ts paths` paths on disk.
 *
 * @param repoRoot - Repository root.
 * @returns Sorted POSIX paths.
 */
export function listDiskTestFiles(repoRoot: string): string[] {
  const found: string[] = [];
  const testsDir = join(repoRoot, "tests");
  if (!existsSync(testsDir)) {
    return [];
  }
  walkDirectory(testsDir, (full, name) => {
    if (name.endsWith(".test.ts")) {
      found.push(relative(repoRoot, full).replace(/\\/g, "/"));
    }
  });
  return found.sort((a, b) => a.localeCompare(b));
}

/**
 * Lists `tests/**.test.ts paths` paths present in HEAD.
 *
 * @param repoRoot - Repository root.
 * @returns Sorted POSIX paths (empty when HEAD has no such files or git fails).
 */
export function listHeadTestFiles(repoRoot: string): string[] {
  const result = spawnSync(
    "git",
    ["ls-tree", "-r", "--name-only", "HEAD", "tests"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  if (result.status !== 0) {
    return [];
  }
  return (result.stdout || "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.endsWith(".test.ts"))
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Reads a blob from HEAD; returns null when the path is absent.
 *
 * @param repoRoot - Repository root.
 * @param repoPath - Repo-relative path.
 * @returns File text or null.
 */
export function readHeadFile(
  repoRoot: string,
  repoPath: string,
): string | null {
  const result = spawnSync("git", ["show", `HEAD:${repoPath}`], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    return null;
  }
  return result.stdout;
}

/**
 * Compares disk test assertion counts against HEAD baselines.
 *
 * @param repoRoot - Repository root.
 * @returns One row per dropped file or lowered count.
 */
export function listAssertionFloorDrops(
  repoRoot: string,
): AssertionFloorDrop[] {
  const headFiles = new Set(listHeadTestFiles(repoRoot));
  const diskFiles = new Set(listDiskTestFiles(repoRoot));
  const drops: AssertionFloorDrop[] = [];

  for (const path of [...headFiles].sort((a, b) => a.localeCompare(b))) {
    const headSource = readHeadFile(repoRoot, path);
    if (headSource === null) {
      continue;
    }
    const head = countAssertions(headSource);
    if (!diskFiles.has(path)) {
      drops.push({
        path,
        head,
        disk: { it: 0, expect: 0 },
        reason: "deleted",
      });
      continue;
    }
    const diskSource = readFileSync(join(repoRoot, path), "utf8");
    const disk = countAssertions(diskSource);
    if (disk.it < head.it || disk.expect < head.expect) {
      drops.push({
        path,
        head,
        disk,
        reason: "counts-dropped",
      });
    }
  }

  return drops;
}

/**
 * Formats drop rows into a single error message.
 *
 * @param drops - Floor violations.
 * @returns Multi-line message.
 */
export function formatAssertionFloorDrops(drops: AssertionFloorDrop[]): string {
  const lines = drops.map((drop) => {
    if (drop.reason === "deleted") {
      return `${drop.path}: deleted (HEAD it=${String(drop.head.it)} expect=${String(drop.head.expect)})`;
    }
    return `${drop.path}: it ${String(drop.disk.it)}<${String(drop.head.it)} or expect ${String(drop.disk.expect)}<${String(drop.head.expect)}`;
  });
  return [
    "check-test-assertion-floor: it()/expect() counts must not drop vs HEAD:",
    ...lines.map((line) => `  - ${line}`),
  ].join("\n");
}

/**
 * Asserts assertion floor; throws when any HEAD test lost it()/expect().
 *
 * @param repoRoot - Repository root.
 * @throws When any HEAD test file lost `it(` or `expect(` counts on disk.
 */
export function assertTestAssertionFloor(
  repoRoot: string = process.cwd(),
): void {
  const drops = listAssertionFloorDrops(repoRoot);
  if (drops.length > 0) {
    throw new Error(formatAssertionFloorDrops(drops));
  }
}

function main(): void {
  runCheckMain("check-test-assertion-floor: OK\n", () => {
    assertTestAssertionFloor();
  });
}

invokeIfCli(import.meta.url, main);
