/**
 * @file gate: check-logic-layout script expectations.
 */

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { assertLogicLayout } from "../../scripts/check-logic-layout";
import {
  createTempRepo,
  seedLogicHomeLoader,
  writeRepoFile,
} from "../helpers/tempRepo";

describe("check-logic-layout", () => {
  it("accepts the migrated logic tree", () => {
    expect(() => {
      assertLogicLayout();
    }).not.toThrow();
  });

  it("requires src/logic", () => {
    const repoRoot = createTempRepo("logic-missing-");
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/missing src\/logic/);
  });

  it("rejects logic files outside allowed slug folders", () => {
    const repoRoot = createTempRepo("logic-bad-slug-");
    writeRepoFile(repoRoot, "src/logic/orphan/load.ts");
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/unexpected path src\/logic\/orphan\/load.ts/);
  });

  it("rejects legacy src/site", () => {
    const repoRoot = createTempRepo("logic-layout-");
    seedLogicHomeLoader(repoRoot);
    mkdirSync(join(repoRoot, "src", "site"), { recursive: true });
    expect(() => {
      assertLogicLayout(repoRoot);
    }).toThrow(/forbid src\/site/);
  });
});
