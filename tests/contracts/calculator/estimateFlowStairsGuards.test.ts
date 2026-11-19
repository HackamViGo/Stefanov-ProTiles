/**
 * @file stair tread billing guard branches (zero / missing width).
 */

import { describe, expect, it } from "vitest";
import { stairTreadBillableLinearMeters } from "../../../src/contracts/calculator/estimateFlowStairs";

const rules = {
  minimumBillableMetersPerTread: 1,
  shapeSurchargePercent: { straight: 0, curved: 20, spiral: 40 },
};

describe("stairTreadBillableLinearMeters guards", () => {
  it("returns 0 when treadCount is not positive", () => {
    expect(stairTreadBillableLinearMeters(0, 1, rules)).toBe(0);
    expect(stairTreadBillableLinearMeters(-2, 1, rules)).toBe(0);
  });

  it("returns 0 when treadWidth is missing or not positive", () => {
    expect(stairTreadBillableLinearMeters(3, undefined, rules)).toBe(0);
    expect(stairTreadBillableLinearMeters(3, 0, rules)).toBe(0);
    expect(stairTreadBillableLinearMeters(3, -0.1, rules)).toBe(0);
  });
});
