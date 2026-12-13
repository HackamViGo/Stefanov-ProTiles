/**
 * @file regression tests: priced m²/lm rows must not disappear (issue #99).
 */

import { describe, expect, it } from "vitest";

import { selectOption, setQuantity } from "@/contracts/calculator/answers";
import {
  buildCatalogIndex,
  stairsPricingRulesFromCatalog,
} from "@/contracts/calculator/catalog";
import {
  collectStepLines,
  materializeLine,
  partitionLines,
} from "@/contracts/calculator/summary";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

import {
  loadBathroomBranch,
  loadStaircaseBranch,
} from "../../content/loadCalculatorContent";
import { bathroomDemolitionStepFixture } from "./bathroomDemolitionFixture";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";
import {
  goldenEmptyStep,
  goldenStepById,
  goldenSummaryView,
} from "./goldenScenarioKit";

const index = buildCatalogIndex(loadPricingCatalog());
const stairsRules = stairsPricingRulesFromCatalog(loadPricingCatalog());

function stairPrepPrimerFixture() {
  const branch = loadStaircaseBranch();
  const prepStep = goldenStepById(branch, "preparation");
  const prepGroup = prepStep.groups.find((group) => group.id === "prepItems");
  const primer = prepGroup?.options.find((option) => option.id === "primerP02");
  const p02 = index["P02"];
  if (prepGroup === undefined || primer === undefined || p02 === undefined) {
    throw new Error("missing staircase primer fixture");
  }
  const answers = selectOption({
    measures: {},
    step: prepStep,
    group: prepGroup,
    option: primer,
    prev: goldenEmptyStep(),
  });
  return { branch, prepStep, prepGroup, primer, p02, answers };
}

function demolitionEscapeWithQuantityLines(quantity: number) {
  const { step, group, walls, escape } = bathroomDemolitionStepFixture();
  const r01 = index["R01"];
  if (r01 === undefined) {
    throw new Error("missing R01 catalog row");
  }
  const withQuantity = setQuantity({
    step,
    optionId: walls.id,
    group,
    value: quantity,
    prev: {
      ...goldenEmptyStep(),
      selected: { [group.id]: [walls.id] },
    },
  });
  const lines = collectStepLines({
    step,
    answers: { ...withQuantity, escapeId: escape.id },
    index,
    labels,
  });
  return { r01, lines };
}

function areaEscapeEpoxyGroutSummaryView() {
  const branch = loadBathroomBranch();
  const f02 = index["F02"];
  if (f02 === undefined) {
    throw new Error("missing F02 catalog row");
  }
  const view = goldenSummaryView(branch, {
    developedArea: {
      ...goldenEmptyStep(),
      escapeId: "areaUnknown",
    },
    tilesAndGrout: {
      selected: {
        tileFormat: ["format60x120"],
        grout: ["groutEpoxy"],
      },
      quantities: {},
      measures: {},
    },
  });
  return { f02, view };
}

describe("summary — missing quantity source collect and materialize", () => {
  // spec: C4.1-4
  it("collectStepLines keeps a priced m² choice when no cross-step area exists", () => {
    const { prepStep, p02, answers } = stairPrepPrimerFixture();
    const lines = collectStepLines({
      step: prepStep,
      answers,
      index,
      labels,
      measures: { treadCount: 10, treadWidth: 1 },
      ...(stairsRules !== undefined ? { stairsRules } : {}),
    });
    expect(lines.some((line) => line.label === p02.titleBg)).toBe(true);
  });

  // spec: C8-1
  it("materializeLine returns a row for a priced m² catalog choice without quantityFrom", () => {
    const { primer, p02, answers } = stairPrepPrimerFixture();
    const line = materializeLine({
      item: p02,
      option: primer,
      answers,
      index,
      labels,
      measures: { treadCount: 10, treadWidth: 1 },
      ...(stairsRules !== undefined ? { stairsRules } : {}),
    });
    expect(line).toBeDefined();
    expect(line?.label).toBe(p02.titleBg);
  });

  // spec: C8-3
  it("missing quantity source yields inspection badge rows without a total amount", () => {
    const { primer, p02, answers } = stairPrepPrimerFixture();
    const line = materializeLine({
      item: p02,
      option: primer,
      answers,
      index,
      labels,
    });
    expect(line).toBeDefined();
    expect(line?.amount).toBeUndefined();
    expect(line?.countsTowardTotal).toBe(false);
    expect(line?.badge?.label).toBe(labels.catalog.inspectionRequired);
  });
});

describe("summary — bathroom demolition escape lines", () => {
  // spec: C4.1-12
  it("demolition escape keeps typed m² demolition amount in the total", () => {
    const { r01, lines } = demolitionEscapeWithQuantityLines(5);
    const demolitionLine = lines.find((line) => line.label === r01.titleBg);
    expect(demolitionLine).toBeDefined();
    expect(demolitionLine?.amount).toBe("60 €");
    expect(demolitionLine?.countsTowardTotal).toBe(true);
    const partitioned = partitionLines(lines);
    expect(
      partitioned.counting.some((line) => line.label === r01.titleBg),
    ).toBe(true);
  });

  // spec: C5-1
  it("area escape shows inspection badge on band-priced grout without an amount", () => {
    const { f02, view } = areaEscapeEpoxyGroutSummaryView();
    const groutLine = view.lines.find((line) => line.label === f02.titleBg);
    expect(groutLine).toBeDefined();
    expect(groutLine?.amount).toBeUndefined();
    expect(groutLine?.badge?.label).toBe(labels.catalog.inspectionRequired);
    expect(groutLine?.countsTowardTotal).toBe(false);
    const partitioned = partitionLines(view.lines);
    expect(
      partitioned.afterVisit.some((line) => line.label === f02.titleBg),
    ).toBe(true);
  });
});
