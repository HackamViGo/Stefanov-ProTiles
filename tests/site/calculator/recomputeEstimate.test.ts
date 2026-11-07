/**
 * @file server inquiry recompute (O11).
 */

import { describe, expect, it } from "vitest";
import { recomputeEstimate } from "../../../src/site/calculator/recomputeEstimate";
import { buildCalculatorCatalog } from "../../../src/site/calculator/buildCalculatorCatalog";
import { loadPricingCatalog } from "../../../src/site/pricing/loadPricingCatalog";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";

describe("recomputeEstimate", () => {
  it("recomputes total from content flow and flags tampered client totals", () => {
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
      escapes: [],
    };
    const trusted = recomputeEstimate({
      branchId: "bathroom",
      answers,
    });
    expect(trusted.tariffVersion.length).toBeGreaterThan(0);
    expect(trusted.tampered).toBe(false);

    const wrongTotal = trusted.totalLabelBg ?? "от 1 €";
    const tampered = recomputeEstimate({
      branchId: "bathroom",
      answers,
      clientTotalLabelBg:
        trusted.totalLabelBg === wrongTotal ? `${wrongTotal} ` : wrongTotal,
    });
    expect(tampered.tampered).toBe(true);
  });

  it("loads stair rules from catalog without stair-specific estimate billing (Q17b)", () => {
    const catalog = buildCalculatorCatalog(loadPricingCatalog());
    expect(catalog.stairs).toBeDefined();
    const bathroom = recomputeEstimate({
      branchId: "bathroom",
      answers: { selected: {}, quantities: {}, escapes: [] },
    });
    expect(bathroom.totalMinor).toBe(0);
  });
});
