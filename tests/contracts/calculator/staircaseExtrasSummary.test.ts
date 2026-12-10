/**
 * @file staircase preparation and finishing extras summary lines (issue #99).
 */

import { describe, expect, it } from "vitest";

import { selectOption } from "@/contracts/calculator/answers";
import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import { partitionLines } from "@/contracts/calculator/summary";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

import { loadStaircaseBranch } from "../../content/loadCalculatorContent";
import {
  goldenEmptyStep,
  goldenSelectExclusive,
  goldenStairDimensionsAnswers,
  goldenStepById,
  goldenSummaryView,
} from "./goldenScenarioKit";

const branch = loadStaircaseBranch();
const index = buildCatalogIndex(loadPricingCatalog());

function stairBaseCommitted() {
  return {
    material: goldenSelectExclusive({
      branch,
      stepId: "material",
      groupId: "materialType",
      optionId: "tile",
    }),
    dimensions: goldenStairDimensionsAnswers(branch, 10, 100, "straight"),
  };
}

function prepAnswers(optionId: "primerP02" | "cleanP03") {
  const prep = goldenStepById(branch, "preparation");
  const group = prep.groups.find((entry) => entry.id === "prepItems");
  const option = group?.options.find((entry) => entry.id === optionId);
  if (group === undefined || option === undefined) {
    throw new Error(`missing prep option ${optionId}`);
  }
  return selectOption({
    measures: {},
    step: prep,
    group,
    option,
    prev: goldenEmptyStep(),
  });
}

function finishingImpregnateAnswers() {
  const finishing = goldenStepById(branch, "finishing");
  const group = finishing.groups.find((entry) => entry.id === "treatment");
  const option = group?.options.find((entry) => entry.id === "impregnateF07");
  if (group === undefined || option === undefined) {
    throw new Error("missing impregnateF07");
  }
  return selectOption({
    measures: {},
    step: finishing,
    group,
    option,
    prev: goldenEmptyStep(),
  });
}

describe("summary — staircase extras catalog lines", () => {
  // spec: C8-1
  it("Грундиране Шлайфане and Импрегниране each add a summary line in the flow", () => {
    const primerTitle = index["P02"]?.titleBg;
    const sandingTitle = index["P03"]?.titleBg;
    const impregnateTitle = index["F07"]?.titleBg;
    if (
      primerTitle === undefined ||
      sandingTitle === undefined ||
      impregnateTitle === undefined
    ) {
      throw new Error("missing staircase catalog titles");
    }
    const primerView = goldenSummaryView(branch, {
      ...stairBaseCommitted(),
      preparation: prepAnswers("primerP02"),
    });
    const sandingView = goldenSummaryView(branch, {
      ...stairBaseCommitted(),
      preparation: prepAnswers("cleanP03"),
    });
    const impregnateView = goldenSummaryView(branch, {
      ...stairBaseCommitted(),
      finishing: finishingImpregnateAnswers(),
    });
    expect(primerView.lines.some((line) => line.label === primerTitle)).toBe(
      true,
    );
    expect(sandingView.lines.some((line) => line.label === sandingTitle)).toBe(
      true,
    );
    expect(
      impregnateView.lines.some((line) => line.label === impregnateTitle),
    ).toBe(true);
  });
});

describe("summary — staircase extras badges", () => {
  // spec: C8-3
  it("staircase extra lines without a billable m² source carry no amount", () => {
    const view = goldenSummaryView(branch, {
      ...stairBaseCommitted(),
      preparation: prepAnswers("primerP02"),
    });
    const primerTitle = index["P02"]?.titleBg;
    const line = view.lines.find((entry) => entry.label === primerTitle);
    expect(line).toBeDefined();
    expect(line?.amount).toBeUndefined();
    expect(line?.countsTowardTotal).toBe(false);
  });

  // spec: C8-5
  it("partitions staircase extras with inspection badges into after-visit", () => {
    const view = goldenSummaryView(branch, {
      ...stairBaseCommitted(),
      preparation: prepAnswers("cleanP03"),
    });
    const sandingTitle = index["P03"]?.titleBg;
    const line = view.lines.find((entry) => entry.label === sandingTitle);
    expect(line).toBeDefined();
    const buckets = partitionLines(view.lines);
    expect(
      buckets.afterVisit.some((entry) => entry.label === sandingTitle),
    ).toBe(true);
    expect(buckets.counting.some((entry) => entry.label === sandingTitle)).toBe(
      false,
    );
  });
});
