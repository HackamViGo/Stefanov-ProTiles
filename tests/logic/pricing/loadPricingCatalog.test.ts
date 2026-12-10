/**
 * @file shared catalog loader tests.
 */

import { describe, expect, it } from "vitest";

import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

describe("loadPricingCatalog", () => {
  // spec: P5-1
  it("parses the live catalog without calculator-specific fields", () => {
    const catalog = loadPricingCatalog();
    expect(catalog.tariffVersion.length).toBeGreaterThan(0);
    expect(catalog.items.length).toBeGreaterThan(0);
    expect(catalog.items.every((row) => "titleBg" in row)).toBe(true);
  });
});
