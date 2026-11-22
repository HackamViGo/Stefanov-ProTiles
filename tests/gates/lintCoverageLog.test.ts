/**
 * @file Fixtures for lint coverage matrix — never reads `.tmp/lint-pass-log.md`.
 */

import { describe, expect, it } from "vitest";
import {
  assertCoverageComplete,
  findCoverageHoles,
  type ToolReport,
} from "../../scripts/lint-matrix/coverage";
import { formatPassLog } from "../../scripts/lint-matrix/write-pass-log";

const REQUIRED_TOOLS = [
  "eslint",
  "prettier",
  "tsc",
  "knip",
  "jscpd",
  "cruise",
  "editorconfig",
  "secrets",
  "bypass",
] as const;

function reportsForTracked(
  tracked: string[],
  overrides: Partial<Record<(typeof REQUIRED_TOOLS)[number], string[]>> = {},
): ToolReport[] {
  return REQUIRED_TOOLS.map((tool) => ({
    tool,
    files: overrides[tool] ?? tracked,
  }));
}

describe("lint coverage matrix (fixtures only)", () => {
  it("fails when ESLint is green but the file is missing from its report", () => {
    const tracked = ["src/ui/components/atoms/Button.tsx"];
    const reports = reportsForTracked(tracked, { eslint: [] });
    const holes = findCoverageHoles(tracked, reports);
    expect(holes.some((h) => h.missingTool === "eslint")).toBe(true);
    expect(assertCoverageComplete(tracked, reports)).toBe(false);
  });

  it("fails when a file was seen only by EditorConfig and secrets", () => {
    const tracked = ["src/logic/shared/readContentJson.ts"];
    const reports: ToolReport[] = [
      { tool: "editorconfig", files: tracked },
      { tool: "secrets", files: tracked },
    ];
    expect(assertCoverageComplete(tracked, reports)).toBe(false);
    expect(
      findCoverageHoles(tracked, reports).some(
        (h) => h.missingTool === "eslint",
      ),
    ).toBe(true);
  });

  it("passes when every required tool lists the tracked file", () => {
    const tracked = ["src/logic/shared/readContentJson.ts"];
    const reports = reportsForTracked(tracked);
    expect(assertCoverageComplete(tracked, reports)).toBe(true);
    expect(formatPassLog(reports)).toContain("## eslint");
    expect(formatPassLog(reports)).toContain("readContentJson.ts");
  });

  it("uses a lighter matrix for skill blueprint paths", () => {
    const tracked = [
      ".cursor/skills/frontend/assets/blueprint/logic/loader.ts",
    ];
    const reports: ToolReport[] = [
      {
        tool: "eslint",
        files: tracked,
      },
      {
        tool: "prettier",
        files: tracked,
      },
      {
        tool: "editorconfig",
        files: tracked,
      },
      {
        tool: "secrets",
        files: tracked,
      },
      {
        tool: "bypass",
        files: tracked,
      },
    ];
    expect(assertCoverageComplete(tracked, reports)).toBe(true);
    expect(
      findCoverageHoles(tracked, reports).some((h) => h.missingTool === "tsc"),
    ).toBe(false);
  });

  it("does not treat a quiet ignore as coverage for markdown", () => {
    const tracked = ["docs/standards/contributing.md"];
    const reports: ToolReport[] = [
      { tool: "prettier", files: tracked },
      { tool: "editorconfig", files: tracked },
      { tool: "secrets", files: tracked },
    ];
    const holes = findCoverageHoles(tracked, reports);
    expect(holes.map((h) => h.missingTool).sort()).toEqual(
      ["frontmatter", "markdownlint"].sort(),
    );
  });
});
