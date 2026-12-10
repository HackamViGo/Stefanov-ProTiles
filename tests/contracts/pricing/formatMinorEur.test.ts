/**
 * @file EUR formatting helper tests.
 */

import { describe, expect, it } from "vitest";

import { formatMinorEur } from "@/contracts/pricing/formatMinorEur";

describe("formatMinorEur", () => {
  // spec: C8-11
  it("uses a Bulgarian decimal comma in euro amounts", () => {
    expect(formatMinorEur(3840)).toBe("38,4 €");
    expect(formatMinorEur(3200)).toBe("32 €");
  });
});
