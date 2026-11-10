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
  demoCalculatorLabels,
  demoCatalog,
  fillerChoice,
  minimalFlowRaw,
} from "./fixtures";
import { loadPricingDisplayLabels } from "../../../src/logic/shared/loadPricingDisplayLabels";
import { buildCalculatorDisplayLabels } from "../../../src/logic/calculator/buildCalculatorCatalog";

const pricingLabels = loadPricingDisplayLabels();
const calculatorLabels = buildCalculatorDisplayLabels(pricingLabels);

describe("buildFlowViewModel", () => {
  it("adds price hints for priced catalog rows and badges for non-priced kinds", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "catalogKinds",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "multiple",
              options: [
                {
                  id: "pricedQty",
                  kind: "quantity",
                  catalogCode: "R01",
                  unit: "m2",
                  titleBg: "Къртене",
                },
                {
                  id: "quote",
                  kind: "toggle",
                  catalogCode: "B07",
                  titleBg: "Оферта",
                },
                {
                  id: "inspect",
                  kind: "toggle",
                  catalogCode: "R05",
                  titleBg: "Оглед",
                },
                {
                  id: "gift",
                  kind: "toggle",
                  catalogCode: "GIFT",
                  titleBg: "Подарък",
                },
                {
                  id: "incl",
                  kind: "toggle",
                  catalogCode: "INCL",
                  titleBg: "Вкл.",
                },
                {
                  id: "from",
                  kind: "choice",
                  catalogCode: "B06",
                  titleBg: "Пакет",
                },
              ],
            },
          ],
        },
      ],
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
      steps: [
        {
          id: "demolition",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "multiple",
              options: [
                {
                  id: "walls",
                  kind: "quantity",
                  catalogCode: "R01",
                  unit: "m2",
                  titleBg: "Стени",
                },
                {
                  id: "quote",
                  kind: "toggle",
                  catalogCode: "B07",
                  titleBg: "Оферта",
                },
              ],
            },
          ],
          escape: {
            id: "skip",
            labelBg: "Пропусни",
            lineLabelBg: "Пропуснато",
            effect: "skip_to_final",
          },
        },
        {
          id: "late",
          questionBg: "Q2",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g2",
              mode: "exclusive",
              options: [
                {
                  id: "lateOpt",
                  kind: "choice",
                  catalogCode: "T01",
                  titleBg: "Късно",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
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
