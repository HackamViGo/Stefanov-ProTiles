/**
 * @file estimateFlow integration for stair tread lines (P13).
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { contractEstimateLabels as labels, stairCatalog } from "./fixtures";

describe("estimateFlow stair tread billing", () => {
  const flow: FlowDefinition = {
    id: "staircase",
    titleBg: "stairs",
    finalBg: {
      titleBg: "f",
      inquiryCtaBg: "c",
      offerTitleBg: "o",
      emptyOfferBg: "e",
      includedGroupBg: "i",
      afterVisitGroupBg: "a",
      totalLabelBg: "t",
      disclaimerBg: "d",
      restartBg: "r",
      eyebrowBg: "b",
      photosHintBg: "p",
      priorityOfferBg: "priority",
    },
    steps: [
      {
        id: "dimensions",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "measures",
            mode: "multiple",
            options: [
              {
                id: "treadCount",
                kind: "quantity",
                titleBg: "Count",
                unit: "item",
                measureId: "treadCount",
              },
              {
                id: "treadWidth",
                kind: "quantity",
                titleBg: "Width",
                measureId: "treadWidth",
                step: 0.01,
              },
            ],
          },
          {
            id: "material",
            mode: "exclusive",
            options: [
              {
                id: "tile",
                kind: "choice",
                catalogCode: "D13",
                quantityFrom: "treadCount",
                titleBg: "Tile tread",
              },
            ],
          },
        ],
      },
    ],
  };

  const catalog = stairCatalog([
    {
      code: "D13",
      titleBg: "Tread install",
      unit: "linear_m",
      laborPriceKind: "priced",
      amountMinor: 3000,
    },
  ]);

  it("multiplies treadCount × max(width, 1m) × rate", () => {
    const answers: FlowAnswers = {
      selected: { measures: ["treadCount", "treadWidth"], material: ["tile"] },
      quantities: { treadCount: 14, treadWidth: 0.8 },
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, catalog, labels, answers);
    expect(result.totalMinor).toBe(14 * 1 * 3000);
  });

  it("uses width when above minimum", () => {
    const answers: FlowAnswers = {
      selected: { measures: ["treadCount", "treadWidth"], material: ["tile"] },
      quantities: { treadCount: 1, treadWidth: 1.5 },
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, catalog, labels, answers);
    expect(result.totalMinor).toBe(4500);
  });
});
