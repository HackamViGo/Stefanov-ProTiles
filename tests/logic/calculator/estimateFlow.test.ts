/**
 * @file estimateFlow pure function tests.
 */

import { describe, expect, it } from "vitest";
import {
  emptyFlowAnswers,
  type FlowAnswers,
} from "../../../src/contracts/calculator/answers";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { formatMinorEur } from "../../../src/contracts/calculator/formatMinorEur";
import type { Estimate } from "../../../src/contracts/calculator/estimateFlowTypes";
import type { BranchId } from "../../../src/contracts/calculator/flow";
import { loadBranchEstimateContext } from "../../../src/logic/calculator/loadBranchEstimateContext";
import {
  bathroomAnswers,
  loadBathroomHarness,
  withBathroomAnswers,
} from "./bathroomFlowHarness";

type BranchPriceScenario = {
  branchId: BranchId;
  answers: FlowAnswers;
  expectedCountingLines: number;
};

function expectLinesToReconcileWithTotal(estimate: Estimate): void {
  const countingLines = estimate.lines.filter(
    (line) => line.amountMinor !== undefined && line.amountMinor > 0,
  );
  const lineTotal = countingLines.reduce(
    (sum, line) => sum + (line.amountMinor ?? 0),
    0,
  );
  expect(lineTotal).toBe(estimate.totalMinor);
  for (const line of countingLines) {
    expect(line.priceLabelBg).toContain(formatMinorEur(line.amountMinor ?? 0));
  }
  if (estimate.totalMinor > 0) {
    expect(estimate.totalLabelBg).toContain(
      formatMinorEur(estimate.totalMinor),
    );
  }
}

function interiorPriceAnswers(): FlowAnswers {
  const answers = emptyFlowAnswers();
  answers.selected["tileFormat"] = ["formatT04"];
  answers.quantities["formatT04"] = 10;
  answers.selected["layingPattern"] = ["layDiagonal"];
  return answers;
}

function exteriorPriceAnswers(): FlowAnswers {
  const answers = emptyFlowAnswers();
  answers.selected["material"] = ["tiles"];
  answers.selected["areaMeasureTiles"] = ["areaTiles"];
  answers.quantities["areaTiles"] = 10;
  return answers;
}

function staircasePriceAnswers(): FlowAnswers {
  const answers = emptyFlowAnswers();
  answers.selected["materialType"] = ["tile"];
  answers.selected["measures"] = ["treadCount", "treadWidth"];
  answers.selected["shape"] = ["curved"];
  answers.quantities["treadCount"] = 14;
  answers.quantities["treadWidth"] = 80;
  return answers;
}

const branchPriceScenarios: BranchPriceScenario[] = [
  {
    branchId: "bathroom",
    answers: withBathroomAnswers((draft) => {
      draft.selected["developedBand"] = ["bandSmall"];
      draft.selected["demolitionItems"] = ["demolishWalls"];
      draft.quantities["demolishWalls"] = 4;
    }),
    expectedCountingLines: 2,
  },
  {
    branchId: "interior",
    answers: interiorPriceAnswers(),
    expectedCountingLines: 1,
  },
  {
    branchId: "exterior",
    answers: exteriorPriceAnswers(),
    expectedCountingLines: 0,
  },
  {
    branchId: "staircase",
    answers: staircasePriceAnswers(),
    expectedCountingLines: 2,
  },
];

describe("estimateFlow bathroom", () => {
  const { flow, catalog, labels } = loadBathroomHarness();

  it("starts with no total", () => {
    const estimate = estimateFlow(flow, catalog, labels, emptyFlowAnswers());
    expect(estimate.totalLabelBg).toBeUndefined();
    expect(estimate.lines).toHaveLength(0);
  });

  it("adds package line for B01", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandSmall"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(125_000);
    expect(estimate.lines.some((line) => line.id === "bandSmall")).toBe(true);
    const bandLine = estimate.lines.find((line) => line.id === "bandSmall");
    expect(bandLine?.noteBg).toBe("15 m²");
  });

  it("exposes band measureValue as area measure", () => {
    const answers = withBathroomAnswers((draft) => {
      draft.selected["developedBand"] = ["bandMedium"];
    });
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(
      estimate.lines.find((line) => line.id === "bandMedium")?.noteBg,
    ).toBe("25 m²");
  });

  it("adds debris R05 line after prompt yes", () => {
    const answers = bathroomAnswers();
    answers.selected["demolitionItems"] = ["demolishWalls"];
    answers.quantities["demolishWalls"] = 4;
    answers.prompts["debris"] = "yes";
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const debris = estimate.lines.find((line) => line.id === "prompt-debris");
    expect(debris?.badge).toBe("inspection");
  });

  it("adds B08 package at 2000 EUR", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandLarge"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(200_000);
  });

  it("adds inspection line for bandOther (B07)", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandOther"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const line = estimate.lines.find((entry) => entry.id === "bandOther");
    expect(line?.badge).toBe("inspection");
    expect(estimate.totalMinor).toBe(0);
  });

  it("adds inspection escape on developed area unknown", () => {
    const answers = bathroomAnswers();
    answers.escapes = ["areaUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find((line) => line.id === "areaUnknown");
    expect(escapeLine?.badge).toBe("inspection");
  });

  it("adds inspection escape line", () => {
    const answers = bathroomAnswers();
    answers.escapes = ["demolitionUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find(
      (line) => line.id === "demolitionUnknown",
    );
    expect(escapeLine?.badge).toBe("inspection");
    expect(escapeLine?.group).toBe("after");
  });
});

describe("estimateFlow branch price consistency", () => {
  it.each(branchPriceScenarios)(
    "reconciles $branchId line prices with the total",
    ({ branchId, answers, expectedCountingLines }) => {
      const { catalog, flow, labels } = loadBranchEstimateContext(branchId);
      const estimate = estimateFlow(flow, catalog, labels, answers);
      const countingLines = estimate.lines.filter(
        (line) => line.amountMinor !== undefined && line.amountMinor > 0,
      );

      expect(countingLines).toHaveLength(expectedCountingLines);
      expectLinesToReconcileWithTotal(estimate);
    },
  );
});
