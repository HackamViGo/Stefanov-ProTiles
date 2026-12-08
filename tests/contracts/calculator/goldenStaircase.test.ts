/**
 * @file staircase golden scenarios (SPEC C11-3).
 */

import { describe, expect, it } from "vitest";

import { setQuantity } from "@/contracts/calculator/answers";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";

import { loadStaircaseBranch } from "../../content/loadCalculatorContent";
import {
  assertGoldenDraftScenario,
  goldenEmptyStep,
  goldenSelectExclusive,
  goldenStairDimensionsAnswers,
  goldenStepById,
  type GoldenExpectedLine,
} from "./goldenScenarioKit";

const branch = loadStaircaseBranch();

function buildDimensions(
  treadCount: number,
  treadWidthCm: number,
  shapeId: "straight" | "curved" | "spiral",
): StepAnswers {
  return goldenStairDimensionsAnswers(
    branch,
    treadCount,
    treadWidthCm,
    shapeId,
  );
}

function buildMaterial(materialId: "tile" | "stone"): StepAnswers {
  return goldenSelectExclusive({
    branch,
    stepId: "material",
    groupId: "materialType",
    optionId: materialId,
  });
}

// draft: owner confirmation pending (#95) — see .tmp/golden-drafts.md

const goldenScenarios: {
  id: string;
  committed: CommittedAnswers;
  expectedLines: GoldenExpectedLine[];
  total: string;
}[] = [
  {
    id: "S1",
    committed: {
      material: buildMaterial("tile"),
      dimensions: buildDimensions(10, 100, "straight"),
    },
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "320 €",
      },
    ],
    // S1: billable 10 × max(1 m, 1 m) × 32 €/m = 320 €.
    total: "320 €",
  },
  {
    id: "S2",
    committed: {
      material: buildMaterial("stone"),
      dimensions: buildDimensions(8, 90, "straight"),
    },
    expectedLines: [
      {
        label: "Монтаж на стъпало от естествен камък с чело",
        amount: "360 €",
      },
    ],
    // S2: 8 × max(0,9 m → 1 m) × 45 €/m = 360 €.
    total: "360 €",
  },
  {
    id: "S3",
    committed: {
      dimensions: {
        ...goldenEmptyStep(),
        escapeId: "unknownDimensions",
      },
    },
    expectedLines: [
      {
        label: "Неизвестни размери — нужен оглед",
        badge: "след оглед",
      },
    ],
    // S3: escape adds inspection line only (no catalog lines).
    total: "Цената се уточнява при оглед",
  },
  {
    id: "S4",
    committed: (() => {
      const finStep = goldenStepById(branch, "finishing");
      const plinthGroup = finStep.groups.find((group) => group.id === "plinth");
      const plinthD17 = plinthGroup?.options.find(
        (option) => option.id === "plinthD17",
      );
      if (plinthGroup === undefined || plinthD17 === undefined) {
        throw new Error("missing plinth");
      }
      return {
        material: buildMaterial("tile"),
        dimensions: buildDimensions(12, 100, "straight"),
        finishing: setQuantity({
          step: finStep,
          optionId: plinthD17.id,
          group: plinthGroup,
          value: 3,
          prev: goldenEmptyStep(),
        }),
      };
    })(),
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "384 €",
      },
      {
        label: "Стълбищен равен цокъл, готов нарязан",
        amount: "30 €",
      },
    ],
    // S4: D13 32 € × 12 m = 384 €; D17 10 € × 3 л.м. = 30 €.
    total: "414 €",
  },
  {
    id: "S5",
    committed: (() => {
      const finStep = goldenStepById(branch, "finishing");
      const treatmentGroup = finStep.groups.find(
        (group) => group.id === "treatment",
      );
      const silicone = treatmentGroup?.options.find(
        (option) => option.id === "siliconeF03",
      );
      if (treatmentGroup === undefined || silicone === undefined) {
        throw new Error("missing silicone");
      }
      return {
        material: buildMaterial("tile"),
        dimensions: buildDimensions(10, 80, "straight"),
        finishing: setQuantity({
          step: finStep,
          optionId: silicone.id,
          group: treatmentGroup,
          value: 2.5,
          prev: goldenEmptyStep(),
        }),
      };
    })(),
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "320 €",
      },
      {
        label: "Силикониране на ъгли и санитарни връзки",
        amount: "20 €",
      },
    ],
    // S5: D13 32 € × 10 m (80 cm → 1 m billable) = 320 €; F03 8 € × 2,5 = 20 €.
    total: "340 €",
  },
  {
    id: "S6",
    committed: {
      material: buildMaterial("tile"),
      dimensions: buildDimensions(10, 100, "curved"),
    },
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "320 €",
      },
      { label: "Извита (+20 %)", amount: "64 €" },
    ],
    // S6: C8-8 tread 320 € + C8-7 shape 20 % = 64 €.
    total: "384 €",
  },
  {
    id: "S7",
    committed: {
      material: buildMaterial("tile"),
      dimensions: buildDimensions(10, 100, "spiral"),
    },
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "320 €",
      },
      { label: "Винтова (+40 %)", amount: "128 €" },
    ],
    // S7: tread 320 € + spiral 40 % = 128 €.
    total: "448 €",
  },
  {
    id: "S8",
    committed: {
      material: buildMaterial("tile"),
      dimensions: buildDimensions(10, 120, "straight"),
    },
    expectedLines: [
      {
        label: "Монтаж на стъпало от плочки/гранитогрес с чело",
        amount: "384 €",
      },
    ],
    // S8: 10 × 1,2 m × 32 €/m = 384 € (C8-8 billable width).
    total: "384 €",
  },
];

// spec: C11-3
describe("staircase golden scenarios S1–S8", () => {
  it.each(goldenScenarios)("$id matches draft lines and total", (scenario) => {
    expect.hasAssertions();
    assertGoldenDraftScenario(branch, scenario);
  });
});
