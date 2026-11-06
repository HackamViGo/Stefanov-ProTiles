/**
 * @file docs/standards/testing.md — TDD gate for page-by-page content architecture fixes.
 */

import { describe, expect, it } from "vitest";
import { formatFindingsByScope } from "../../scripts/content-audit/formatFindings";
import { scanContentArchitecture } from "../../scripts/content-audit/scanContentArchitecture";
import { smokeSiteLoaders } from "../../scripts/content-audit/smokeSiteLoaders";

describe("site loader smoke", () => {
  it("loads every page and chrome view model from content/", () => {
    expect(() => {
      smokeSiteLoaders();
    }).not.toThrow();
  });
});

describe("content architecture (page-by-page plan)", () => {
  it("has no UI/Logic/Data violations", () => {
    const findings = scanContentArchitecture(process.cwd());
    expect(findings, formatFindingsByScope(findings)).toEqual([]);
  });
});
