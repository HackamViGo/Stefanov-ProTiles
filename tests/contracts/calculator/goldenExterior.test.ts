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
const noCountingTotal = "Цената се уточнява при оглед";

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
    step,
    group: heightGroup,
    option: heightOption,
    prev: answers,
  });
}

function buildTilesDemolitionWithDebris(floorM2: number): StepAnswers {
  const step = goldenStepById(branch, "tilesPrepFinish");
  const baseGroup = step.groups.find((group) => group.id === "tilesBasePrep");
  if (baseGroup === undefined) {
    throw new Error("missing tilesBasePrep group");
  }
  const answers = setQuantity({
    step,
    optionId: "tilesDemolishFloor",
    group: baseGroup,
    value: floorM2,
    prev: goldenEmptyStep(),
  });
  return { ...answers, prompts: { debrisTiles: "yes" } };
}

function buildStonePath(): CommittedAnswers {
  const placementStep = goldenStepById(branch, "stonePlacementKind");
  const placementGroup = placementStep.groups.find(
    (group) => group.id === "stonePlacement",
  );
  const floor = placementGroup?.options.find(
    (option) => option.id === "stoneFloor",
  );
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
    placementGroup === undefined ||
    floor === undefined ||
    bandGroup === undefined ||
    thicknessGroup === undefined ||
    band === undefined ||
    thin === undefined
  ) {
    throw new Error("missing stone options");
  }
  const withBand = selectOption({
    step: bandStep,
    group: bandGroup,
    option: band,
    prev: goldenEmptyStep(),
  });
  const bandAnswers = selectOption({
    step: bandStep,
    group: thicknessGroup,
    option: thin,
    prev: withBand,
  });
  return {
    materialPick: buildMaterial("stone"),
    stonePlacementKind: selectOption({
      step: placementStep,
      group: placementGroup,
      option: floor,
      prev: goldenEmptyStep(),
    }),
    stoneThicknessArea: bandAnswers,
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
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    id: "tilesS2",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatLarge", 10),
      tilesPrepFinish: (() => {
        const step = goldenStepById(branch, "tilesPrepFinish");
        const group = step.groups.find((entry) => entry.id === "tilesBasePrep");
        const demolish = group?.options.find(
          (option) => option.id === "tilesDemolishFloor",
        );
        if (group === undefined || demolish === undefined) {
          throw new Error("missing tilesDemolishFloor");
        }
        return setQuantity({
          step,
          optionId: demolish.id,
          group,
          value: 5,
          prev: goldenEmptyStep(),
        });
      })(),
    },
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    id: "tilesH06",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 15),
      tilesPrepFinish: (() => {
        const step = goldenStepById(branch, "tilesPrepFinish");
        const group = step.groups.find((entry) => entry.id === "tilesBasePrep");
        const hydro = group?.options.find(
          (option) => option.id === "tilesWaterproof",
        );
        if (group === undefined || hydro === undefined) {
          throw new Error("missing tilesWaterproof");
        }
        return selectOption({
          step,
          group,
          option: hydro,
          prev: goldenEmptyStep(),
        });
      })(),
    },
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    id: "raisedS1",
    committed: {
      materialPick: buildMaterial("raised"),
      raisedAreaHeight: buildRaisedArea(30, "heightLow"),
    },
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    id: "stoneS1",
    committed: buildStonePath(),
    expectedLines: [],
    total: noCountingTotal,
  },
  {
    // draft: owner confirmation pending (#95)
    // Debris „Да“ adds R05 as a „след оглед“ line; no counted amount (as main).
    id: "tilesDebrisS1",
    committed: {
      materialPick: buildMaterial("tiles"),
      tilesFormatArea: buildTilesFormatArea("formatStandard", 12),
      tilesPrepFinish: buildTilesDemolitionWithDebris(5),
    },
    expectedLines: [
      { label: "Извозване и такси за депо", badge: "след оглед" },
    ],
    total: noCountingTotal,
  },
  {
    id: "pathSwitchS1",
    resolveCommitted: () => {
      // Tiles path with demolition and debris „Да“ (see tilesDebrisS1), then
      // the material switch to raised must drop the R05 line (C5-5).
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
    expectedLines: [],
    total: noCountingTotal,
  },
];

function committedFor(scenario: GoldenScenario): CommittedAnswers {
  if ("resolveCommitted" in scenario) {
    return scenario.resolveCommitted();
  }
  return scenario.committed;
}

// spec: C11-3
describe("exterior golden scenarios", () => {
  it.each(goldenScenarios)("$id matches draft lines and total", (scenario) => {
    const view = goldenSummaryView(branch, committedFor(scenario));
    expect(goldenLineExpectations(view)).toEqual(scenario.expectedLines);
    expect(view.total.value).toBe(scenario.total);
  });
});
