/**
 * @file gate: bypass annotations stay allowlisted.
 */

import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  assertBypassAnnotations,
  scanBypassAnnotations,
} from "../../scripts/check-bypass-annotations";

describe("check-bypass-annotations", () => {
  it("reports no unallowlisted hits on the live repository", () => {
    const repoRoot = process.cwd();
    expect(scanBypassAnnotations(repoRoot)).toEqual([]);
    expect(() => {
      assertBypassAnnotations(repoRoot);
    }).not.toThrow();
  });

  it("flags eslint-disable outside the allowlist", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "bypass-audit-"));
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    writeFileSync(
      join(repoRoot, "scripts", "bypass-allowlist.json"),
      JSON.stringify({ entries: [] }),
    );
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "rogue.ts"),
      "// eslint-disable-next-line no-console\n",
    );

    const findings = scanBypassAnnotations(repoRoot);
    expect(findings.some((f) => f.kind === "eslint-disable")).toBe(true);
    expect(() => {
      assertBypassAnnotations(repoRoot);
    }).toThrow(/unallowlisted bypass annotations/);
  });

  // CLI main(), allowlist load via process.exit — covered via scanBypassAnnotations on cwd only.
});
