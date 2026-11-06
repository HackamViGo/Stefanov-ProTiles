/**
 * @file Design-token architecture gate — must stay empty findings.
 */

import { describe, expect, it } from "vitest";
import { formatDesignTokenFindings } from "../../scripts/css-audit/designTokenTypes";
import { scanDesignTokens } from "../../scripts/css-audit/scanDesignTokens";

describe("design tokens", () => {
  it("has no unused, near-dupe, or site tier-leak findings", () => {
    const findings = scanDesignTokens(process.cwd());
    expect(findings, formatDesignTokenFindings(findings)).toEqual([]);
  });
});
