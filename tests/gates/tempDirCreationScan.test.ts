/**
 * @file Gate: tracked test files must not create temp dirs outside tests/helpers/tempDir.
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  TEMP_DIR_POLICY_DOCUMENTED_NON_TEST_VIOLATIONS,
  listTempDirPolicyViolations,
  scanTrackedFilesForTempDirPolicy,
} from "./tempDirPolicy";

const TEXT_EXT = /\.(ts|tsx|js|mjs|cjs|json|md|yaml|yml|sh|css)$/i;

function trackedTextFilesFromGit(): Map<string, string> {
  const root = process.cwd();
  const listed = execSync("git ls-files", { encoding: "utf8" })
    .trim()
    .split("\n")
    .filter(Boolean);
  const map = new Map<string, string>();
  for (const rel of listed) {
    if (!TEXT_EXT.test(rel)) {
      continue;
    }
    map.set(rel, readFileSync(join(root, rel), "utf8"));
  }
  return map;
}

describe("temp dir creation policy (tracked tests)", () => {
  it("flags each banned pattern in fixture strings", () => {
    const mk = ["mk", "dtemp", "Sync"].join("");
    const slashTmp = ["/", "tmp"].join("");
    const cases: Array<[string, string]> = [
      ["mkdtempSync", `${mk}()`],
      ["tmpdir(", "import x; tmpdir();"],
      [slashTmp, ['const p = "', "/", "tmp/foo", '";'].join("")],
      ["process.env.TMPDIR", "process.env.TMPDIR"],
    ];
    for (const [label, body] of cases) {
      const scan = listTempDirPolicyViolations("tests/gates/_fixture_.ts");
      const hits = scan(body);
      expect(hits.length, label).toBeGreaterThan(0);
    }
  });

  it("passes on the live tracked file tree", () => {
    const violations = scanTrackedFilesForTempDirPolicy(
      trackedTextFilesFromGit(),
    );
    const testTree = violations.filter((line) => line.startsWith("tests/"));
    expect(testTree).toEqual([]);
    const nonTest = violations.filter((line) => !line.startsWith("tests/"));
    expect([...nonTest].sort()).toEqual(
      [...TEMP_DIR_POLICY_DOCUMENTED_NON_TEST_VIOLATIONS].sort(),
    );
  });
});
