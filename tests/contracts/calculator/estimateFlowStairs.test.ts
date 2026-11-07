/**
 * @file P13 stair tread billing tests.
 */

import { describe, expect, it } from "vitest";
import { stairTreadBillableLinearMeters } from "../../../src/contracts/calculator/estimateFlowStairs";

const rules = {
  minimumBillableMetersPerTread: 1,
  shapeSurchargePercent: { straight: 0, curved: 20, spiral: 40 },
};

describe("stairTreadBillableLinearMeters", () => {
  it("bills treadCount × max(width, 1m)", () => {
    expect(stairTreadBillableLinearMeters(1, 1, rules)).toBe(1);
    expect(stairTreadBillableLinearMeters(1, 1.5, rules)).toBe(1.5);
    expect(stairTreadBillableLinearMeters(1, 0.5, rules)).toBe(1);
    expect(stairTreadBillableLinearMeters(14, 0.8, rules)).toBe(14);
  });
});
