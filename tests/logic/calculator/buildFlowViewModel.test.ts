/**
 * @file buildFlowViewModel price hints and estimate bridge (O2).
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import {
  buildEstimateViewModel,
  buildFlowViewModel,
} from "../../../src/logic/calculator/buildFlowViewModel";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import {
  catalogPriceKindsRawStep,
  demoCalculatorLabels,
  demoCatalog,
  demolitionEscapeAndLateRawSteps,
  minimalFlowRaw,
} from "./fixtures";
import { loadPricingDisplayLabels } from "../../../src/logic/shared/loadPricingDisplayLabels";
import { buildCalculatorDisplayLabels } from "../../../src/logic/calculator/buildCalculatorCatalog";

const pricingLabels = loadPricingDisplayLabels();
const calculatorLabels = buildCalculatorDisplayLabels(pricingLabels);

describe("buildFlowViewModel", () => {
  it("adds price hints for priced catalog rows and badges for non-priced kinds", () => {
    const raw = minimalFlowRaw({
      steps: [catalogPriceKindsRawStep()],
    });
    const flow = parseFlow(raw, demoCatalog);
    const view = buildFlowViewModel(
      flow,
      demoCatalog,
      calculatorLabels,
      pricingLabels,
    );
    const options = view.steps[0]?.groups[0]?.options ?? [];
    const byId = Object.fromEntries(options.map((o) => [o.id, o]));
    expect(byId["pricedQty"]?.priceHintBg).toContain("€");
    expect(byId["quote"]?.badge).toBe("quotation");
    expect(byId["inspect"]?.badge).toBe("inspection");
    expect(byId["gift"]?.badge).toBe("gift");
    expect(byId["incl"]?.badge).toBe("included");
    expect(byId["incl"]?.badgeLabelBg).toBe(calculatorLabels.badges.included);
    expect(byId["from"]?.priceHintBg).toContain(
      pricingLabels.catalog.prefixFrom,
    );
  });

  it("maps estimateFlow line kinds and escape effects through buildEstimateViewModel", () => {
    const raw = minimalFlowRaw({
      steps: demolitionEscapeAndLateRawSteps(),
    });
    const flow = parseFlow(raw, demoCatalog);
    const pricedAnswers: FlowAnswers = {
      selected: { g: ["walls", "quote"] },
      quantities: { walls: 4 },
      escapes: [],
      prompts: {},
    };
    const pricedVm = buildEstimateViewModel(
      flow,
      pricedAnswers,
      demoCatalog,
      demoCalculatorLabels,
    );
    expect(pricedVm.totalLabelBg).toBeDefined();
    expect(pricedVm.lines.some((line) => line.badge === "quotation")).toBe(
      true,
    );

    const skipAnswers: FlowAnswers = {
      selected: { g2: ["lateOpt"] },
      quantities: {},
      escapes: ["skip"],
      prompts: {},
    };
    const skipVm = buildEstimateViewModel(
      flow,
      skipAnswers,
      demoCatalog,
      demoCalculatorLabels,
    );
    expect(skipVm.lines).toHaveLength(0);
  });
});
