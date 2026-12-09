/**
 * @file bathroom golden scenarios (SPEC C11-3).
 */

import { describe, expect, it } from "vitest";

import {
  resolveStateAfterBack,
  resolveStateAfterForwardCommit,
} from "@/contracts/calculator/flow";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";

import { loadBathroomBranch } from "../../content/loadCalculatorContent";
import { goldenLineExpectations, goldenSummaryView } from "./goldenScenarioKit";

const branch = loadBathroomBranch();

type ExpectedLine = {
  label: string;
  amount?: string;
  badge?: string;
};

function bandChoice(
  optionId: "bandSmall" | "bandMedium" | "bandLarge" | "bandOther",
  measureValue?: number,
): StepAnswers {
  const measures =
    measureValue === undefined ? {} : ({ area: measureValue } as const);
  return {
    selected: { developedBand: [optionId] },
    quantities: {},
    measures: { ...measures },
  };
}

function tilesAndGroutChoice(input: {
  tileFormat:
    | "formatStandard"
    | "format60x120"
    | "format120x120"
    | "formatLarge"
    | "formatXxl";
  grout?: "groutCement" | "groutEpoxy";
}): StepAnswers {
  const selected: Record<string, string[]> = {
    tileFormat: [input.tileFormat],
  };
  if (input.grout !== undefined) {
    selected["grout"] = [input.grout];
  }
  return {
    selected,
    quantities: {},
    measures: {},
  };
}

function goldenBathroomView(committed: CommittedAnswers) {
  return goldenSummaryView(branch, committed);
}

const goldenS8LaterSteps: CommittedAnswers = {
  demolition: {
    selected: { demolitionItems: ["demolishWalls"] },
    quantities: { demolishWalls: 10 },
    measures: {},
  },
  tilesAndGrout: tilesAndGroutChoice({ tileFormat: "formatStandard" }),
  details: {
    selected: { constructions: ["niche"] },
    quantities: { niche: 1 },
    measures: {},
  },
};

function resolveGoldenS8Committed(withB06: CommittedAnswers): CommittedAnswers {
  expect(
    resolveStateAfterBack({
      branch,
      committed: withB06,
      currentStepId: "details",
    }),
  ).toEqual({ kind: "step", stepId: "tilesAndGrout" });
  expect(
    resolveStateAfterBack({
      branch,
      committed: withB06,
      currentStepId: "tilesAndGrout",
    }),
  ).toEqual({ kind: "step", stepId: "demolition" });
  expect(
    resolveStateAfterBack({
      branch,
      committed: withB06,
      currentStepId: "demolition",
    }),
  ).toEqual({ kind: "step", stepId: "developedArea" });
  const developedStep = branch.steps.find(
    (step) => step.id === "developedArea",
  );
  if (developedStep === undefined) {
    throw new Error("missing developedArea step");
  }
  const recommitted: CommittedAnswers = {
    developedArea: bandChoice("bandSmall", 15),
    ...goldenS8LaterSteps,
  };
  expect(
    resolveStateAfterForwardCommit({
      branch,
      committed: recommitted,
      commitStep: developedStep,
      skippedToFinal: false,
    }),
  ).toEqual({ screen: "step", stepId: "demolition" });
  expect(recommitted["developedArea"]?.selected["developedBand"]).toEqual([
    "bandSmall",
  ]);
  return recommitted;
}

type GoldenScenario = {
  id: string;
  expectedLines: ExpectedLine[];
  total: string;
  committed?: CommittedAnswers;
  resolveCommitted?: () => CommittedAnswers;
};

const goldenScenarios: GoldenScenario[] = [
  {
    id: "S1",
    committed: {
      developedArea: bandChoice("bandSmall", 15),
    },
    expectedLines: [
      {
        label: "Малка баня (разгърната площ до 15 м²)",
        amount: "от 1250 €",
      },
    ],
    total: "от 1250 €",
  },
  {
    id: "S2",
    committed: {
      developedArea: bandChoice("bandMedium", 25),
      demolition: {
        selected: {
          demolitionItems: ["demolishWalls", "demolishFloor"],
        },
        quantities: { demolishWalls: 20, demolishFloor: 5 },
        measures: {},
        prompts: { debris: "yes" },
      },
      tilesAndGrout: tilesAndGroutChoice({ tileFormat: "format60x120" }),
      details: {
        selected: { constructions: ["niche", "mitre"] },
        quantities: { niche: 1, mitre: 3.5 },
        measures: {},
      },
    },
    expectedLines: [
      {
        label: "Стандартна баня (разгърната площ до 25 м²)",
        amount: "от 1500 €",
      },
      { label: "Демонтаж на стари стенни плочки", amount: "240 €" },
      { label: "Демонтаж на стари подови плочки", amount: "70 €" },
      { label: "Извозване и такси за депо", badge: "след оглед" },
      { label: "Гранитогрес 60×120 см", amount: "75 €" },
      {
        label: "Стандартна ниша с лайсни, без конструкция",
        amount: "100 €",
      },
      { label: "Герунг 45°", amount: "122,5 €" },
    ],
    total: "2107,5 €",
  },
  {
    id: "S3",
    committed: {
      developedArea: bandChoice("bandLarge", 40),
      demolition: {
        selected: { demolitionItems: ["demolishScreed"] },
        quantities: { demolishScreed: 10 },
        measures: {},
      },
      tilesAndGrout: tilesAndGroutChoice({
        tileFormat: "format120x120",
        grout: "groutEpoxy",
      }),
      details: {
        selected: {
          constructions: ["wcStructure", "fullCladding", "suspendedCeiling"],
        },
        quantities: { wcStructure: 1, fullCladding: 12 },
        measures: {},
      },
    },
    expectedLines: [
      {
        label: "Голяма баня (разгърната площ до 40 м²)",
        amount: "от 2000 €",
      },
      { label: "Къртене на стара замазка до 5 см", amount: "180 €" },
      { label: "Гранитогрес 120×120 см", amount: "520 €" },
      { label: "Фугиране с епоксидна/реактивна фуга", amount: "640 €" },
      {
        label: "Метална кутия/конструкция и обшивка за WC структура",
        amount: "150 €",
      },
      { label: "Цялостна обшивка на баня с конструкция и ГК", amount: "480 €" },
      { label: "Окачен таван в баня", badge: "след оглед" },
    ],
    total: "3970 €",
  },
  {
    id: "S4",
    committed: {
      developedArea: bandChoice("bandSmall", 15),
      tilesAndGrout: tilesAndGroutChoice({ tileFormat: "formatLarge" }),
      details: {
        selected: {
          constructions: ["windowReveal"],
          specialConditions: [
            "nonStandardDetails",
            "expensiveTiles",
            "nonStandardScope",
            "difficultAccess",
          ],
        },
        quantities: { windowReveal: 2.45 },
        measures: {},
      },
    },
    expectedLines: [
      {
        label: "Малка баня (разгърната площ до 15 м²)",
        amount: "от 1250 €",
      },
      { label: "Голям формат 120×240/260 см", badge: "след оглед" },
      { label: "Обръщане на прозорец/врата с плочки", amount: "68,6 €" },
      { label: "Нестандартни детайли към баня", badge: "след оглед" },
      { label: "Особено скъпи/деликатни плочи", badge: "след оглед" },
      {
        label: "Нестандартен или силно усложнен обхват",
        badge: "след оглед",
      },
      {
        label: "Работа при силно усложнен достъп/геометрия",
        badge: "след оглед",
      },
    ],
    total: "1318,6 €",
  },
  {
    id: "S5",
    committed: {
      developedArea: bandChoice("bandSmall", 15),
      details: {
        selected: { constructions: ["mitre"] },
        quantities: { mitre: 0.333 },
        measures: {},
      },
    },
    expectedLines: [
      {
        label: "Малка баня (разгърната площ до 15 м²)",
        amount: "от 1250 €",
      },
      { label: "Герунг 45°", amount: "11,66 €" },
    ],
    total: "1261,66 €",
  },
  {
    id: "S6",
    committed: {
      developedArea: {
        selected: {},
        quantities: {},
        measures: {},
        escapeId: "areaUnknown",
      },
      demolition: {
        selected: { demolitionItems: ["demolishFloor"] },
        quantities: { demolishFloor: 7.25 },
        measures: {},
      },
      tilesAndGrout: tilesAndGroutChoice({
        tileFormat: "formatStandard",
        grout: "groutEpoxy",
      }),
    },
    expectedLines: [
      { label: "Не знам размерите / нужен оглед", badge: "след оглед" },
      { label: "Демонтаж на стари подови плочки", amount: "101,5 €" },
      {
        label: "Фугиране с епоксидна/реактивна фуга",
        badge: "след оглед",
      },
    ],
    total: "101,5 €",
  },
  {
    id: "S7",
    committed: {
      developedArea: bandChoice("bandOther"),
    },
    expectedLines: [{ label: "Друг размер", badge: "след оглед" }],
    total: "Цената се уточнява при оглед",
  },
  {
    id: "S8",
    resolveCommitted: () =>
      resolveGoldenS8Committed({
        developedArea: bandChoice("bandMedium", 25),
        ...goldenS8LaterSteps,
      }),
    expectedLines: [
      {
        label: "Малка баня (разгърната площ до 15 м²)",
        amount: "от 1250 €",
      },
      { label: "Демонтаж на стари стенни плочки", amount: "120 €" },
      {
        label: "Стандартна ниша с лайсни, без конструкция",
        amount: "100 €",
      },
    ],
    // S8 total 1470 € derived from SPEC C11-3 prices: B01 1250 € + R01 10 m² × 12 € + D07 ×1 100 €.
    total: "1470 €",
  },
];

function committedForScenario(scenario: GoldenScenario): CommittedAnswers {
  if (scenario.resolveCommitted !== undefined) {
    return scenario.resolveCommitted();
  }
  if (scenario.committed === undefined) {
    throw new Error(`golden scenario ${scenario.id} has no committed answers`);
  }
  return scenario.committed;
}

// spec: C11-3
describe("bathroom golden scenarios S1–S8", () => {
  it.each(goldenScenarios)(
    "$id matches owner-confirmed lines and total",
    (scenario) => {
      const committed = committedForScenario(scenario);
      const view = goldenBathroomView(committed);
      expect(goldenLineExpectations(view)).toEqual(scenario.expectedLines);
      expect(view.total.value).toBe(scenario.total);
    },
  );
});
