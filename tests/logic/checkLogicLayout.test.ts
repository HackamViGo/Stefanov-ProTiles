/**
 * @file gate: check-logic-layout script expectations.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { assertLogicLayout } from "../../scripts/check-logic-layout";

describe("check-logic-layout", () => {
  it("accepts the migrated logic tree", () => {
    expect(() => {
      assertLogicLayout();
    }).not.toThrow();
  });

  it("requires src/logic", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "logic-missing-"));
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/missing src\/logic/);
  });

  it("rejects logic files outside allowed slug folders", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "logic-bad-slug-"));
    const orphan = join(repoRoot, "src", "logic", "orphan", "load.ts");
    mkdirSync(join(orphan, ".."), { recursive: true });
    writeFileSync(orphan, "export {}\n");
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/unexpected path src\/logic\/orphan\/load.ts/);
  });

  it("rejects legacy src/site", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "logic-layout-"));
    mkdirSync(join(repoRoot, "src", "logic", "home"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "logic", "home", "loadHomePage.ts"),
      "export {}\n",
    );
    mkdirSync(join(repoRoot, "src", "site"), { recursive: true });
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/forbid src\/site/);
  });
});
