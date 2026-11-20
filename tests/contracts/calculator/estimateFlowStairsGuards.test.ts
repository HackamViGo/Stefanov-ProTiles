/**
 * @file stair tread billing guard branches (zero / missing width).
 */

import { describe, expect, it } from "vitest";
import { stairTreadBillableLinearMeters } from "../../../src/contracts/calculator/estimateFlowStairs";
import { defaultStairBillingRules } from "./fixtures";

describe("stairTreadBillableLinearMeters guards", () => {
  it("returns 0 when treadCount is not positive", () => {
    expect(stairTreadBillableLinearMeters(0, 1, defaultStairBillingRules)).toBe(
      0,
    );
    expect(
      stairTreadBillableLinearMeters(-2, 1, defaultStairBillingRules),
    ).toBe(0);
  });

  it("returns 0 when treadWidth is missing or not positive", () => {
    expect(
      stairTreadBillableLinearMeters(3, undefined, defaultStairBillingRules),
    ).toBe(0);
    expect(stairTreadBillableLinearMeters(3, 0, defaultStairBillingRules)).toBe(
      0,
    );
    expect(
      stairTreadBillableLinearMeters(3, -0.1, defaultStairBillingRules),
    ).toBe(0);
  });
});
