/**
 * @file server inquiry recompute (O11).
 */

import { describe, expect, it } from "vitest";
import { recomputeEstimate } from "../../../src/logic/calculator/recomputeEstimate";
import { buildCalculatorCatalog } from "../../../src/logic/calculator/buildCalculatorCatalog";
import { loadPricingCatalog } from "../../../src/logic/shared/loadPricingCatalog";
import {
  emptyFlowAnswers,
  type FlowAnswers,
} from "../../../src/contracts/calculator/answers";

describe("recomputeEstimate", () => {
  it("recomputes total from content flow and flags tampered client totals", () => {
    const answers: FlowAnswers = emptyFlowAnswers();
    const trusted = recomputeEstimate({
      branchId: "bathroom",
      answers,
    });
    const catalog = loadPricingCatalog();
    expect(trusted.tariffVersion).toBe(catalog.tariffVersion);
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

  it("recomputes staircase tread billing from content (P13)", () => {
    const catalog = buildCalculatorCatalog(loadPricingCatalog());
    expect(catalog.stairs).toBeDefined();
    const answers: FlowAnswers = {
      selected: {
        measures: ["treadCount", "treadWidth"],
        materialType: ["tile"],
      },
      quantities: { treadCount: 14, treadWidth: 0.8 },
      escapes: [],
      prompts: {},
    };
    const result = recomputeEstimate({
      branchId: "staircase",
      answers,
    });
    const d13 = catalog.itemsByCode["D13"];
    const rate = d13?.amountMinor ?? 0;
    const min = catalog.stairs?.minimumBillableMetersPerTread ?? 1;
    const billableM = 14 * Math.max(0.8, min);
    expect(result.totalMinor).toBe(Math.round(billableM * rate));
  });

  it.each(["interior", "exterior"] as const)(
    "recomputes %s branch with committed tariff version",
    (branchId) => {
      const catalog = loadPricingCatalog();
      const result = recomputeEstimate({
        branchId,
        answers: emptyFlowAnswers(),
      });
      expect(result.tariffVersion).toBe(catalog.tariffVersion);
      expect(result.tampered).toBe(false);
    },
  );
});
