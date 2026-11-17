/**
 * @file gate: it()/expect() floor vs HEAD must fail when counts drop.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  assertTestAssertionFloor,
  countAssertions,
  listAssertionFloorDrops,
} from "../../scripts/check-test-assertion-floor";
import {
  commitWithIdentity,
  expectOuterGitConfigUnchanged,
  gitInTempRepo,
} from "./gitTempRepoHarness";

const SAMPLE_TWO = `import { expect, it } from "vitest";
it("a", () => { expect(1).toBe(1); });
it("b", () => { expect(2).toBe(2); });
`;

const SAMPLE_ONE = `import { expect, it } from "vitest";
it("a", () => { expect(1).toBe(1); });
`;

const SEED_NAME = "Floor Test";
const SEED_EMAIL = "floor@example.com";

function seedRepo(prefix: string): string {
  const repoRoot = mkdtempSync(join(tmpdir(), prefix));
  gitInTempRepo(repoRoot, ["init"]);
  mkdirSync(join(repoRoot, "tests", "gates"), { recursive: true });
  writeFileSync(join(repoRoot, "tests", "gates", "sample.test.ts"), SAMPLE_TWO);
  gitInTempRepo(repoRoot, ["add", "tests/gates/sample.test.ts"]);
  commitWithIdentity(
    repoRoot,
    SEED_NAME,
    SEED_EMAIL,
    "test: seed assertion floor fixture",
  );
  return repoRoot;
}

describe("test assertion floor", () => {
  it("counts it and expect occurrences", () => {
    expect(countAssertions(SAMPLE_TWO)).toEqual({ it: 2, expect: 2 });
    expect(countAssertions(SAMPLE_ONE)).toEqual({ it: 1, expect: 1 });
  });

  it("passes when counts stay the same or rise", () => {
    const repoRoot = seedRepo("floor-ok-");
    expect(listAssertionFloorDrops(repoRoot)).toEqual([]);
    expect(() => {
      assertTestAssertionFloor(repoRoot);
    }).not.toThrow();

    writeFileSync(
      join(repoRoot, "tests", "gates", "sample.test.ts"),
      `${SAMPLE_TWO}\nit("c", () => { expect(3).toBe(3); });\n`,
    );
    expect(listAssertionFloorDrops(repoRoot)).toEqual([]);
  });

  it("flags when it or expect counts drop vs HEAD", () => {
    const repoRoot = seedRepo("floor-drop-");
    writeFileSync(
      join(repoRoot, "tests", "gates", "sample.test.ts"),
      SAMPLE_ONE,
    );
    const drops = listAssertionFloorDrops(repoRoot);
    expect(drops).toHaveLength(1);
    expect(drops[0]?.path).toBe("tests/gates/sample.test.ts");
    expect(drops[0]?.reason).toBe("counts-dropped");
    expect(drops[0]?.head).toEqual({ it: 2, expect: 2 });
    expect(drops[0]?.disk).toEqual({ it: 1, expect: 1 });
    expect(() => {
      assertTestAssertionFloor(repoRoot);
    }).toThrow(/counts must not drop/);
  });

  it("flags when a HEAD test file is deleted", () => {
    const repoRoot = seedRepo("floor-del-");
    gitInTempRepo(repoRoot, ["rm", "-f", "tests/gates/sample.test.ts"]);
    const drops = listAssertionFloorDrops(repoRoot);
    expect(drops.some((d) => d.reason === "deleted")).toBe(true);
    expect(() => {
      assertTestAssertionFloor(repoRoot);
    }).toThrow(/deleted/);
  });

  it("allows brand-new test files with no HEAD baseline", () => {
    const repoRoot = seedRepo("floor-new-");
    writeFileSync(
      join(repoRoot, "tests", "gates", "brand-new.test.ts"),
      SAMPLE_ONE,
    );
    expect(listAssertionFloorDrops(repoRoot)).toEqual([]);
  });

  it("does not mutate outer .git/config user.* under GIT_DIR", () => {
    expect(() => {
      expectOuterGitConfigUnchanged(() => {
        seedRepo("floor-guard-");
      });
    }).not.toThrow();
  });
});
