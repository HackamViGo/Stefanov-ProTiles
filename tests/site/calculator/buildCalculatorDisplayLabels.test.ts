/**
 * @file buildCalculatorDisplayLabels mapping tests.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildCalculatorDisplayLabels } from "../../../src/site/calculator/buildCalculatorCatalog";
import { parsePricingDisplayLabels } from "../../../src/site/pricing/parsePricingDisplayLabels";

describe("buildCalculatorDisplayLabels", () => {
  it("maps offerBadges from pricing-display-labels.json to badges", () => {
    const raw: unknown = JSON.parse(
      readFileSync("content/site/pricing-display-labels.json", "utf8"),
    );
    const pricing = parsePricingDisplayLabels(raw);
    const calculator = buildCalculatorDisplayLabels(pricing);

    expect(calculator.badges).toEqual(pricing.offerBadges);
    expect(calculator.badges.inspection).toBe("Оглед");
  });
});
