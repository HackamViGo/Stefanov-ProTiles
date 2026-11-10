/**
 * @file gate: nine-folder content layout and cross-page whitelist.
 */

import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  assertContentLayout,
  collectContentLayoutIssues,
  pageIdForSourceFile,
} from "../../scripts/check-content-layout";

describe("check-content-layout", () => {
  it("passes on the live repository", () => {
    expect(collectContentLayoutIssues(process.cwd())).toEqual([]);
    expect(() => {
      assertContentLayout();
    }).not.toThrow();
  });

  it("maps loader file names to page ids", () => {
    expect(pageIdForSourceFile("src/logic/home/loadHomePage.ts")).toBe("home");
    expect(
      pageIdForSourceFile("src/logic/calculator/loadCalculatorPage.ts"),
    ).toBe("calculator");
    expect(
      pageIdForSourceFile("tests/logic/content/contentLayout.test.ts"),
    ).toBe("test");
    expect(pageIdForSourceFile("scripts/content-audit/run-localize.ts")).toBe(
      "audit",
    );
  });

  it("reports a missing content directory", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "content-layout-"));
    expect(collectContentLayoutIssues(repoRoot)).toContain("content/ missing");
    expect(() => {
      assertContentLayout(repoRoot);
    }).toThrow(/check-content-layout/);
  });

  // CLI stderr summary path is exercised in CI via tsx; not unit-tested (process.exit).
});
