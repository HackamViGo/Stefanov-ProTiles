/**
 * @file unit tests for calculator category sanitization.
 */

import { describe, expect, it } from "vitest";
import { sanitizeCalculatorCategory } from "@/logic/calculator/sanitizeCalculatorCategory";

describe("sanitizeCalculatorCategory", () => {
  it("accepts known branch ids", () => {
    expect(sanitizeCalculatorCategory("bathroom")).toBe("bathroom");
  });

  it("rejects unknown values", () => {
    expect(sanitizeCalculatorCategory("not-a-branch")).toBeUndefined();
    expect(sanitizeCalculatorCategory(undefined)).toBeUndefined();
  });
});
