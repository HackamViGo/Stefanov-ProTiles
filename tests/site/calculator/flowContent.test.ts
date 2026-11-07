/**
 * @file production calculator flow JSON vs kit step tables.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFlow } from "../../../src/site/calculator/parseFlow";
import { buildCalculatorCatalog } from "../../../src/site/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/site/pricing/pricingTypes";

const catalog = buildCalculatorCatalog(
  JSON.parse(readFileSync("content/list-of-prices.json", "utf8")) as PricingCatalog,
);

describe("content/calculator flow files", () => {
  it.each([
    ["bathroom", 4],
    ["interior", 4],
    ["exterior", 4],
    ["staircase", 4],
  ] as const)("parses %s with %i steps", (branch, stepCount) => {
    const raw = JSON.parse(readFileSync(`content/calculator/${branch}.json`, "utf8")) as unknown;
    const flow = parseFlow(raw, catalog);
    expect(flow.steps).toHaveLength(stepCount);
  });

  it("bathroom tiles step has format and grout groups", () => {
    const raw = JSON.parse(readFileSync("content/calculator/bathroom.json", "utf8")) as unknown;
    const flow = parseFlow(raw, catalog);
    const tiles = flow.steps.find((step) => step.id === "tilesAndGrout");
    expect(tiles?.groups).toHaveLength(2);
    expect(tiles?.groups[1]?.id).toBe("grout");
  });
});
