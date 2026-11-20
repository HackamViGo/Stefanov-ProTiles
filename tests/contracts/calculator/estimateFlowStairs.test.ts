/**
 * @file P13 stair tread billing tests.
 */

import { describe, expect, it } from "vitest";
import { stairTreadBillableLinearMeters } from "../../../src/contracts/calculator/estimateFlowStairs";
import { defaultStairBillingRules } from "./fixtures";

describe("stairTreadBillableLinearMeters", () => {
  it("bills treadCount × max(width, 1m)", () => {
    expect(stairTreadBillableLinearMeters(1, 1, defaultStairBillingRules)).toBe(
      1,
    );
    expect(
      stairTreadBillableLinearMeters(1, 1.5, defaultStairBillingRules),
    ).toBe(1.5);
    expect(
      stairTreadBillableLinearMeters(1, 0.5, defaultStairBillingRules),
    ).toBe(1);
    expect(
      stairTreadBillableLinearMeters(14, 0.8, defaultStairBillingRules),
    ).toBe(14);
  });
});
