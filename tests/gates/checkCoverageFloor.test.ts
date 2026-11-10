/**
 * @file gate: per-file line coverage floors after vitest --coverage.
 */

import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import type { CoverageShortfall } from "../../scripts/check-coverage-floor";
import {
  assertCoverageFloor,
  findCoverageShortfalls,
  listEnforcedFiles,
} from "../../scripts/check-coverage-floor";

type CoveragePolicy = {
  floorPercent: number;
  scriptFloorPercent?: number;
  scriptIncludeGlobs?: string[];
  includeGlobs: string[];
  excludeGlobs: string[];
};

type LineCoverage = {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
};

const SUMMARY_REL = "coverage/coverage-summary.json";

function createCovFloorRepo(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

function writeCoveragePolicy(repoRoot: string, policy: CoveragePolicy): void {
  writeFileSync(
    join(repoRoot, "coverage-policy.json"),
    JSON.stringify(policy),
  );
}

function writeCoverageSummary(
  repoRoot: string,
  entries: Record<string, { lines: LineCoverage }>,
): void {
  mkdirSync(join(repoRoot, "coverage"), { recursive: true });
  writeFileSync(
    join(repoRoot, "coverage", "coverage-summary.json"),
    JSON.stringify(entries),
  );
}

function seedScriptFloorRepo(
  repoRoot: string,
  scriptFileName: string,
  scriptBody: string,
  lines: LineCoverage,
): void {
  mkdirSync(join(repoRoot, "scripts"), { recursive: true });
  writeFileSync(join(repoRoot, "scripts", scriptFileName), scriptBody);
  writeCoveragePolicy(repoRoot, {
    floorPercent: 50,
    scriptFloorPercent: 90,
    includeGlobs: ["scripts/check-*.ts"],
    excludeGlobs: [],
  });
  const rel = `scripts/${scriptFileName}`;
  writeCoverageSummary(repoRoot, { [rel]: { lines } });
}

function seedPassingSrcOkRepo(repoRoot: string): void {
  mkdirSync(join(repoRoot, "src"), { recursive: true });
  writeFileSync(join(repoRoot, "src", "ok.ts"), "export const ok = 1;\n");
  writeCoveragePolicy(repoRoot, {
    floorPercent: 60,
    includeGlobs: ["src/ok.ts"],
    excludeGlobs: [],
  });
  writeCoverageSummary(repoRoot, {
    "src/ok.ts": {
      lines: { total: 1, covered: 1, skipped: 0, pct: 100 },
    },
  });
}

describe("check-coverage-floor", () => {
  it("lists enforced script and logic paths from coverage-policy.json", () => {
    const repoRoot = process.cwd();
    const parsed = JSON.parse(
      readFileSync(join(repoRoot, "coverage-policy.json"), "utf8"),
    ) as CoveragePolicy;

    const enforced = listEnforcedFiles(repoRoot, parsed);
    expect(
      enforced.some((p) => p === "scripts/check-coverage-floor.ts"),
    ).toBe(true);
    expect(enforced.some((p) => p.startsWith("src/logic/"))).toBe(true);
  });

  it.each([
    {
      title: "applies scriptFloorPercent for enforced script paths",
      prefix: "cov-floor-script-",
      scriptFileName: "check-sample.ts",
      scriptBody: "export {}\n",
      lines: { total: 10, covered: 8, skipped: 0, pct: 80 },
      expected: [
        { file: "scripts/check-sample.ts", pct: 80, floor: 90 },
      ] satisfies CoverageShortfall[],
    },
    {
      title: "uses default scriptIncludeGlobs when scriptFloorPercent is set",
      prefix: "cov-floor-default-globs-",
      scriptFileName: "check-x.ts",
      scriptBody: "export const x = 1;\n",
      lines: { total: 1, covered: 1, skipped: 0, pct: 100 },
      expected: [] as CoverageShortfall[],
    },
  ])("$title", ({ prefix, scriptFileName, scriptBody, lines, expected }) => {
    const repoRoot = createCovFloorRepo(prefix);
    seedScriptFloorRepo(repoRoot, scriptFileName, scriptBody, lines);
    expect(findCoverageShortfalls(repoRoot, SUMMARY_REL)).toEqual(expected);
  });

  it("detects files below the configured floor", () => {
    const repoRoot = createCovFloorRepo("cov-floor-");
    mkdirSync(join(repoRoot, "coverage"), { recursive: true });
    writeCoveragePolicy(repoRoot, {
      floorPercent: 90,
      includeGlobs: ["src/sample.ts"],
      excludeGlobs: [],
    });
    writeCoverageSummary(repoRoot, {
      "src/sample.ts": {
        lines: { total: 10, covered: 5, skipped: 0, pct: 50 },
      },
    });
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(join(repoRoot, "src", "sample.ts"), "export const x = 1;\n");

    const shortfalls = findCoverageShortfalls(repoRoot, SUMMARY_REL);
    expect(shortfalls).toEqual([
      { file: "src/sample.ts", pct: 50, floor: 90 },
    ]);
  });

  it("assertCoverageFloor passes when summary meets policy", () => {
    const repoRoot = createCovFloorRepo("cov-floor-assert-");
    seedPassingSrcOkRepo(repoRoot);
    expect(() => {
      assertCoverageFloor(repoRoot);
    }).not.toThrow();
  });

  it("returns no shortfalls when coverage meets the floor", () => {
    const repoRoot = createCovFloorRepo("cov-floor-ok-");
    seedPassingSrcOkRepo(repoRoot);
    expect(findCoverageShortfalls(repoRoot, SUMMARY_REL)).toEqual([]);
  });

  // assertCoverageFloor and CLI main invoke process.exit on failure — not unit-tested here.
});
