/**
 * @file content-audit: scope-grouped finding output.
 */

import { describe, expect, it } from "vitest";

import { formatFindingsByScope } from "../../scripts/content-audit/formatFindings";

describe("formatFindingsByScope", () => {
  it("reports when no findings exist", () => {
    expect(formatFindingsByScope([])).toBe("No content-architecture findings.");
  });

  it("groups findings under scope headers", () => {
    const report = formatFindingsByScope([
      {
        ruleId: "ui.cyrillic",
        file: "src/app/home/page.tsx",
        line: 1,
        message: "example",
        scopes: ["home"],
      },
    ]);
    expect(report).toContain("[home]");
    expect(report).toContain("ui.cyrillic");
  });
});
