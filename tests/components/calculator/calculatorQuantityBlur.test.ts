/**
 * @file QuantityCard un-mark rules (Q13).
 */

import { describe, expect, it } from "vitest";
import {
  quantityHasPositiveValue,
  shouldUnmarkQuantityOnBlur,
} from "@/contracts/calculator/quantityBlur";

describe("calculatorQuantityBlur", () => {
  it("treats empty and non-positive as un-mark on blur", () => {
    expect(shouldUnmarkQuantityOnBlur("")).toBe(true);
    expect(shouldUnmarkQuantityOnBlur("  ")).toBe(true);
    expect(shouldUnmarkQuantityOnBlur("0")).toBe(true);
    expect(shouldUnmarkQuantityOnBlur("-1")).toBe(true);
    expect(shouldUnmarkQuantityOnBlur("abc")).toBe(true);
  });

  it("keeps selection when value is positive", () => {
    expect(shouldUnmarkQuantityOnBlur("12")).toBe(false);
    expect(shouldUnmarkQuantityOnBlur("0.5")).toBe(false);
    expect(quantityHasPositiveValue("12")).toBe(true);
  });
});
