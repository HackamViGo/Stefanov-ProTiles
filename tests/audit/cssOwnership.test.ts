/**
 * @file CSS ownership gate — must stay empty findings.
 */

import { describe, expect, it } from "vitest";
import { formatCssOwnershipFindings } from "../../scripts/css-audit/cssOwnershipTypes";
import { scanCssOwnership } from "../../scripts/css-audit/scanCssOwnership";

describe("css ownership", () => {
  it("has no footer-hosted foreign media findings", () => {
    const findings = scanCssOwnership(process.cwd());
    expect(findings, formatCssOwnershipFindings(findings)).toEqual([]);
  });
});
