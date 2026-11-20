/**
 * @file estimateFlow integration for stair tread lines (P13).
 */

import { describe, expect, it } from "vitest";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import {
  contractEstimateLabels as labels,
  flowAnswers,
  makeStairsFlow,
  stairCatalog,
  stairTreadMeasuresGroup,
} from "./fixtures";

describe("estimateFlow stair tread billing", () => {
  const flow = makeStairsFlow([
    {
      id: "dimensions",
      questionBg: "q",
      advance: "manual",
      requiredGroups: [],
      groups: [
        stairTreadMeasuresGroup({ widthStep: 0.01 }),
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
  ]);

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
    const answers = flowAnswers({
      selected: { measures: ["treadCount", "treadWidth"], material: ["tile"] },
      quantities: { treadCount: 14, treadWidth: 0.8 },
    });
    const result = estimateFlow(flow, catalog, labels, answers);
    expect(result.totalMinor).toBe(14 * 1 * 3000);
  });

  it("uses width when above minimum", () => {
    const answers = flowAnswers({
      selected: { measures: ["treadCount", "treadWidth"], material: ["tile"] },
      quantities: { treadCount: 1, treadWidth: 1.5 },
    });
    const result = estimateFlow(flow, catalog, labels, answers);
    expect(result.totalMinor).toBe(4500);
  });
});
