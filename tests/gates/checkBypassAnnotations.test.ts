/**
 * @file gate: bypass annotations stay allowlisted.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  assertBypassAnnotations,
  listAllowlistIntegrityProblems,
  scanBypassAnnotations,
} from "../../scripts/check-bypass-annotations";

const DISABLE = "eslint-disable";

function seedEmptyAllowlistRepo(prefix: string): string {
  const repoRoot = mkdtempSync(join(tmpdir(), prefix));
  mkdirSync(join(repoRoot, "scripts"), { recursive: true });
  writeFileSync(
    join(repoRoot, "scripts", "bypass-allowlist.json"),
    JSON.stringify({ entries: [] }),
  );
  return repoRoot;
}

describe("check-bypass-annotations", () => {
  it("reports no unallowlisted hits on the live repository", () => {
    const repoRoot = process.cwd();
    expect(listAllowlistIntegrityProblems(repoRoot)).toEqual([]);
    expect(scanBypassAnnotations(repoRoot)).toEqual([]);
    expect(() => {
      assertBypassAnnotations(repoRoot);
    }).not.toThrow();
  });

  it("flags eslint-disable outside the allowlist", () => {
    const repoRoot = seedEmptyAllowlistRepo("bypass-audit-");
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "rogue.ts"),
      `// ${DISABLE}-next-line no-console\n`,
    );

    const findings = scanBypassAnnotations(repoRoot);
    expect(findings.some((f) => f.kind === "eslint-disable")).toBe(true);
    expect(() => {
      assertBypassAnnotations(repoRoot);
    }).toThrow(/unallowlisted bypass annotations/);
  });

  it("flags dependency-cruiser ignore comments", () => {
    const repoRoot = seedEmptyAllowlistRepo("bypass-depcruise-");
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "rogue.ts"),
      "// dependency-cruiser ignore-next-line\n",
    );

    const findings = scanBypassAnnotations(repoRoot);
    expect(findings.some((f) => f.kind === "depcruise-ignore")).toBe(true);
  });

  it("scans tests/ for bypass annotations", () => {
    const repoRoot = seedEmptyAllowlistRepo("bypass-tests-");
    mkdirSync(join(repoRoot, "tests"), { recursive: true });
    writeFileSync(
      join(repoRoot, "tests", "rogue.test.ts"),
      `// ${DISABLE}-next-line no-console\n`,
    );

    const findings = scanBypassAnnotations(repoRoot);
    expect(findings.some((f) => f.file === "tests/rogue.test.ts")).toBe(true);
  });

  it("reports orphan allowlist rows", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "bypass-orphan-"));
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    writeFileSync(
      join(repoRoot, "scripts", "bypass-allowlist.json"),
      JSON.stringify({
        entries: [
          {
            file: "src/missing.ts",
            line: 1,
            note: "stale",
          },
        ],
      }),
    );
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(join(repoRoot, "src", "clean.ts"), "export {};\n");

    const problems = listAllowlistIntegrityProblems(repoRoot);
    expect(problems.some((p) => p.includes("orphan allowlist"))).toBe(true);
  });

  it("allowlisted line produces no findings", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "bypass-allowlisted-"));
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "ok.ts"),
      `// ${DISABLE}-next-line no-console\n`,
    );
    writeFileSync(
      join(repoRoot, "scripts", "bypass-allowlist.json"),
      JSON.stringify({
        entries: [
          {
            file: "src/ok.ts",
            line: 1,
            note: "fixture",
          },
        ],
      }),
    );

    expect(scanBypassAnnotations(repoRoot)).toEqual([]);
    expect(() => {
      assertBypassAnnotations(repoRoot);
    }).not.toThrow();
  });
});
