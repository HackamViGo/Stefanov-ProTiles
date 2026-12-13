/**
 * @file exterior golden scenarios (SPEC C11-3).
 */

import { describe, expect, it } from "vitest";

import { selectOption, setQuantity } from "@/contracts/calculator/answers";
import { resolveStateAfterForwardCommit } from "@/contracts/calculator/flow";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";

import { loadExteriorBranch } from "../../content/loadCalculatorContent";
import {
  goldenEmptyStep,
  goldenLineExpectations,
  goldenSelectExclusive,
  goldenStepById,
  goldenSummaryView,
  type GoldenExpectedLine,
} from "./goldenScenarioKit";

const branch = loadExteriorBranch();
const labels = loadPricingDisplayLabels();
const noCountingTotal = "Цената се уточнява при оглед";

const E01_LINE = "Външно лепене на гранитогрес до 60×60 см";
const E02_LINE = "Външно лепене на гранитогрес 60×120 см";
const E08_LINE = "Външно лепене на гранитогрес 120×120 см";
const E06_LINE = "Декинг / Двоен под — плочи върху регулируеми опори";
const R02_LINE = "Демонтаж на стари подови плочки";
const H06_LINE = "Хидроизолационна мембрана за тераса/балкон";
const P07_LINE = "Циментова подова замазка до 5 см";
const R05_LINE = "Извозване и такси за депо";

function buildMaterial(materialId: "tiles" | "raised" | "stone"): StepAnswers {
  return goldenSelectExclusive({
    branch,
    stepId: "materialPick",
    groupId: "material",
    optionId: materialId,
  });
}

function buildTilesFormatArea(formatId: string, area: number): StepAnswers {
  const step = goldenStepById(branch, "tilesFormatArea");
  const formatGroup = step.groups.find((entry) => entry.id === "tileFormat");
  const areaGroup = step.groups.find(
    (entry) => entry.id === "areaMeasureTiles",
  );
  const format = formatGroup?.options.find((option) => option.id === formatId);
  const areaOption = areaGroup?.options.find(
    (option) => option.id === "areaTiles",
  );
  if (
    formatGroup === undefined ||
    areaGroup === undefined ||
    format === undefined ||
    areaOption === undefined
  ) {
    throw new Error("missing tiles format or area");
  }
  const withFormat = selectOption({
    measures: {},
    step,
    group: formatGroup,
    option: format,
    prev: goldenEmptyStep(),
  });
  return setQuantity({
    step,
    optionId: areaOption.id,
    group: areaGroup,
    value: area,
    prev: withFormat,
  });
}

function buildRaisedArea(area: number, heightId: string): StepAnswers {
  const step = goldenStepById(branch, "raisedAreaHeight");
  const areaGroup = step.groups.find(
    (group) => group.id === "areaMeasureRaised",
  );
  const heightGroup = step.groups.find((group) => group.id === "raisedHeight");
  const areaOption = areaGroup?.options.find(
    (option) => option.id === "areaRaised",
  );
  const heightOption = heightGroup?.options.find(
    (option) => option.id === heightId,
  );
  if (
    areaGroup === undefined ||
    heightGroup === undefined ||
    areaOption === undefined ||
    heightOption === undefined
  ) {
    throw new Error("missing raised area options");
  }
  const answers = setQuantity({
    step,
    optionId: areaOption.id,
    group: areaGroup,
    value: area,
    prev: goldenEmptyStep(),
  });
  return selectOption({
    measures: {},
    step,
    group: heightGroup,
    option: heightOption,
    prev: answers,
  });
}

function buildTilesPrepFinish(input: {
  demolishFloorM2?: number;
  waterproof?: boolean;
  newScreed?: boolean;
}): StepAnswers {
  const step = goldenStepById(branch, "tilesPrepFinish");
  const baseGroup = step.groups.find((group) => group.id === "tilesBasePrep");
  if (baseGroup === undefined) {
    throw new Error("missing tilesBasePrep group");
  }
  let answers = goldenEmptyStep();
  if (input.demolishFloorM2 !== undefined) {
    answers = setQuantity({
      step,
      optionId: "tilesDemolishFloor",
      group: baseGroup,
      value: input.demolishFloorM2,
      prev: answers,
    });
  }
  if (input.waterproof === true) {
    const hydro = baseGroup.options.find(
      (option) => option.id === "tilesWaterproof",
    );
    if (hydro === undefined) {
      throw new Error("missing tilesWaterproof");
    }
    answers = selectOption({
      measures: {},
      step,
      group: baseGroup,
      option: hydro,
      prev: answers,
    });
  }
  if (input.newScreed === true) {
    const screed = baseGroup.options.find(
      (option) => option.id === "tilesNewScreed",
    );
    if (screed === undefined) {
      throw new Error("missing tilesNewScreed");
    }
    answers = selectOption({
      measures: {},
      step,
      group: baseGroup,
      option: screed,
      prev: answers,
    });
  }
  return answers;
}

function buildTilesDemolitionWithDebris(floorM2: number): StepAnswers {
  return {
    ...buildTilesPrepFinish({ demolishFloorM2: floorM2 }),
    prompts: { debrisTiles: "yes" },
  };
}

function buildStoneThicknessAreaBand20(): StepAnswers {
  const bandStep = goldenStepById(branch, "stoneThicknessArea");
  const bandGroup = bandStep.groups.find(
    (group) => group.id === "stoneAreaBand",
  );
  const thicknessGroup = bandStep.groups.find(
    (group) => group.id === "stoneThickness",
  );
  const band = bandGroup?.options.find((option) => option.id === "stoneArea20");
  const thin = thicknessGroup?.options.find(
    (option) => option.id === "stoneThin",
  );
  if (
    bandGroup === undefined ||
    thicknessGroup === undefined ||
    band === undefined ||
    thin === undefined
  ) {
    throw new Error("missing stone band options");
  }
  const withBand = selectOption({
    measures: {},
    step: bandStep,
    group: bandGroup,
    option: band,
    prev: goldenEmptyStep(),
  });
  return selectOption({
    measures: {},
    step: bandStep,
    group: thicknessGroup,
    option: thin,
    prev: withBand,
  });
}

function buildStonePath(): CommittedAnswers {
  const placementStep = goldenStepById(branch, "stonePlacementKind");
  const placementGroup = placementStep.groups.find(
    (group) => group.id === "stonePlacement",
  );
  const floor = placementGroup?.options.find(
    (option) => option.id === "stoneFloor",
  );
  if (placementGroup === undefined || floor === undefined) {
    throw new Error("missing stone placement");
  }
  return {
    materialPick: buildMaterial("stone"),
    stonePlacementKind: selectOption({
      measures: {},
      step: placementStep,
      group: placementGroup,
      option: floor,
      prev: goldenEmptyStep(),
    }),
    stoneThicknessArea: buildStoneThicknessAreaBand20(),
  };
}

type GoldenScenario =
  | {
      id: string;
      committed: CommittedAnswers;
      expectedLines: GoldenExpectedLine[];
      total: string;
    }
  | {
      id: string;
      resolveCommitted: () => CommittedAnswers;
      expectedLines: GoldenExpectedLine[];
      total: string;
    };

const goldenScenarios: GoldenScenario[] = [
  {
    // 25 m² × 42 € = 1050 € (E01)
    id: "tilesS1",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesObjectType: goldenSelectExclusive({
        branch,
        stepId: "tilesObjectType",
        groupId: "objectType",
        optionId: "objectTerrace",
      }),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 25),
    },
    expectedLines: [{ label: E01_LINE, amount: "1050 €" }],
    total: "1050 €",
  },
  {
    // E01 1050 + R02 5×14=70 + H06 25×20=500 + P07 25×20=500 = 2120 €
    id: "tilesFullPrep",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 25),
      tilesPrepFinish: buildTilesPrepFinish({
        demolishFloorM2: 5,
        waterproof: true,
        newScreed: true,
      }),
    },
    expectedLines: [
      { label: E01_LINE, amount: "1050 €" },
      { label: R02_LINE, amount: "70 €" },
      { label: H06_LINE, amount: "500 €" },
      { label: P07_LINE, amount: "500 €" },
    ],
    total: "2120 €",
  },
  {
    // 10 m² × 52 € = 520 € (E02)
    id: "tilesS2",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatLarge", 10),
    },
    expectedLines: [{ label: E02_LINE, amount: "520 €" }],
    total: "520 €",
  },
  {
    // 25 m² × 30 € = 750 € (E06)
    id: "raisedS1",
    committed: {
      materialPick: buildMaterial("raised"),
      raisedAreaHeight: buildRaisedArea(25, "heightLow"),
    },
    expectedLines: [{ label: E06_LINE, amount: "750 €" }],
    total: "750 €",
  },
  {
    id: "stoneS1",
    committed: buildStonePath(),
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    // E01 12×42=504 + R02 5×14=70; R05 stays „след оглед“.
    id: "tilesDebrisS1",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 12),
      tilesPrepFinish: buildTilesDemolitionWithDebris(5),
    },
    expectedLines: [
      { label: E01_LINE, amount: "504 €" },
      { label: R02_LINE, amount: "70 €" },
      { label: R05_LINE, badge: "след оглед" },
    ],
    total: "574 €",
  },
  {
    id: "pathSwitchS1",
    resolveCommitted: () => {
      const withTiles: CommittedAnswers = {
        materialPick: buildMaterial("tiles"),
        tilesFormatArea: buildTilesFormatArea("formatStandard", 12),
        tilesPrepFinish: buildTilesDemolitionWithDebris(5),
      };
      const materialStep = branch.steps.find(
        (step) => step.id === "materialPick",
      );
      if (materialStep === undefined) {
        throw new Error("missing materialPick");
      }
      const switched: CommittedAnswers = {
        ...withTiles,
        materialPick: buildMaterial("raised"),
        raisedAreaHeight: buildRaisedArea(20, "heightMid"),
      };
      expect(
        resolveStateAfterForwardCommit({
          branch,
          committed: switched,
          commitStep: materialStep,
          skippedToFinal: false,
        }),
      ).toEqual({ screen: "step", stepId: "raisedAreaHeight" });
      return switched;
    },
    // Raised path only: 20 m² × 30 € = 600 €; tiles debris line dropped (C5-5).
    expectedLines: [{ label: E06_LINE, amount: "600 €" }],
    total: "600 €",
  },
];

function committedFor(scenario: GoldenScenario): CommittedAnswers {
  if ("resolveCommitted" in scenario) {
    return scenario.resolveCommitted();
  }
  return scenario.committed;
}

// spec: C11-3, C5-6
describe("exterior golden scenarios", () => {
  it.each(goldenScenarios)("$id matches draft lines and total", (scenario) => {
    const view = goldenSummaryView(branch, committedFor(scenario));
    expect(goldenLineExpectations(view)).toEqual(scenario.expectedLines);
    expect(view.total.value).toBe(scenario.total);
  });
});

// spec: C8-15, C5-6
describe("exterior thin gres format", () => {
  it("shows inspection total when 2 cm gres has no catalog row", () => {
    const view = goldenSummaryView(branch, {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatThinGres", 25),
    });
    expect(goldenLineExpectations(view)).toEqual([]);
    expect(view.total.value).toBe(noCountingTotal);
  });
});

// spec: C8-3, C5-6
describe("exterior raised before area", () => {
  it("shows inspection badge on raised line without area", () => {
    const view = goldenSummaryView(branch, {
      materialPick: buildMaterial("raised"),
    });
    expect(goldenLineExpectations(view)).toEqual([
      { label: E06_LINE, badge: "след оглед" },
    ]);
    expect(view.total.value).toBe(noCountingTotal);
  });
});

// spec: C5-6
describe("exterior large format 120x120", () => {
  it("prices 10 m² at 58 € per m² (E08)", () => {
    const view = goldenSummaryView(branch, {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("format120x120", 10),
    });
    expect(goldenLineExpectations(view)).toEqual([
      { label: E08_LINE, amount: "580 €" },
    ]);
    expect(view.total.value).toBe("580 €");
  });
});

// spec: C8-2
describe("exterior golden quantity notes", () => {
  it("shows m² × unit price on priced tile line", () => {
    const view = goldenSummaryView(branch, {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 25),
    });
    const line = view.lines.find((entry) => entry.label === E01_LINE);
    expect(line?.note).toBe(
      `25 м²${labels.catalog.quantityTimesSeparator}42 €`,
    );
  });
});
