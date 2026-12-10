/**
 * @file interior golden scenarios (SPEC C11-3).
 */

import { describe, expect, it } from "vitest";

import { selectOption, setQuantity } from "@/contracts/calculator/answers";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";

import { loadInteriorBranch } from "../../content/loadCalculatorContent";
import {
  assertGoldenDraftScenario,
  goldenEmptyStep,
  goldenStepById,
  type GoldenExpectedLine,
} from "./goldenScenarioKit";

const branch = loadInteriorBranch();

function buildDemolitionQuantity(
  optionId: "demolishWalls" | "demolishFloor",
  value: number,
): StepAnswers {
  const prep = goldenStepById(branch, "preparation");
  const demoGroup = prep.groups.find((group) => group.id === "demolition");
  const demolish = demoGroup?.options.find((option) => option.id === optionId);
  if (demoGroup === undefined || demolish === undefined) {
    throw new Error(`missing ${optionId}`);
  }
  return setQuantity({
    step: prep,
    optionId: demolish.id,
    group: demoGroup,
    value,
    prev: goldenEmptyStep(),
  });
}

function buildFormatAndArea(input: {
  formatId: string;
  area: number;
  patternId: string;
}): StepAnswers {
  const step = goldenStepById(branch, "formatAndArea");
  const tileGroup = step.groups.find((group) => group.id === "tileFormat");
  const patternGroup = step.groups.find(
    (group) => group.id === "layingPattern",
  );
  if (tileGroup === undefined || patternGroup === undefined) {
    throw new Error("missing formatAndArea groups");
  }
  const format = tileGroup.options.find(
    (option) => option.id === input.formatId,
  );
  const pattern = patternGroup.options.find(
    (option) => option.id === input.patternId,
  );
  if (format === undefined || pattern === undefined) {
    throw new Error("missing format or pattern option");
  }
  let answers = goldenEmptyStep();
  answers = setQuantity({
    step,
    optionId: format.id,
    group: tileGroup,
    value: input.area,
    prev: answers,
  });
  return selectOption({
    measures: {},
    step,
    group: patternGroup,
    option: pattern,
    prev: answers,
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
    id: "S2",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT04",
        area: 12,
        patternId: "layStraight",
      }),
      preparation: buildDemolitionQuantity("demolishWalls", 4),
    },
    expectedLines: [
      { label: "Гранитогрес 60×120 см", amount: "420 €" },
      { label: "Демонтаж на стари стенни плочки", amount: "48 €" },
    ],
    // S2: T04 35 € × 12 m² = 420 €; R01 12 € × 4 m² = 48 €.
    total: "468 €",
  },
  {
    id: "S3",
    committed: {
      formatAndArea: (() => {
        const step = goldenStepById(branch, "formatAndArea");
        const tileGroup = step.groups.find(
          (group) => group.id === "tileFormat",
        );
        const patternGroup = step.groups.find(
          (group) => group.id === "layingPattern",
        );
        const t06 = tileGroup?.options.find(
          (option) => option.id === "formatT06",
        );
        const straight = patternGroup?.options.find(
          (option) => option.id === "layStraight",
        );
        if (
          tileGroup === undefined ||
          patternGroup === undefined ||
          t06 === undefined ||
          straight === undefined
        ) {
          throw new Error("missing T06 scenario");
        }
        const withFormat = selectOption({
          measures: {},
          step,
          group: tileGroup,
          option: t06,
          prev: goldenEmptyStep(),
        });
        return selectOption({
          measures: {},
          step,
          group: patternGroup,
          option: straight,
          prev: withFormat,
        });
      })(),
    },
    expectedLines: [
      {
        label: "Голям формат 120×240/260 см",
        badge: "след оглед",
      },
    ],
    // S3: T06 after_onsite only (no priced total).
    total: "Цената се уточнява при оглед",
  },
  {
    id: "S4",
    committed: {
      formatAndArea: {
        ...goldenEmptyStep(),
        escapeId: "unknownArea",
      },
    },
    expectedLines: [],
    // S4: unknown-area escape (no counting lines).
    total: "Цената се уточнява при оглед",
  },
  {
    id: "S5",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT03",
        area: 5,
        patternId: "layStraight",
      }),
      extras: (() => {
        const extras = goldenStepById(branch, "extras");
        const group = extras.groups.find(
          (entry) => entry.id === "detailsServices",
        );
        const mitre = group?.options.find((option) => option.id === "mitreD01");
        if (group === undefined || mitre === undefined) {
          throw new Error("missing mitre");
        }
        return setQuantity({
          step: extras,
          optionId: mitre.id,
          group,
          value: 1.1,
          prev: goldenEmptyStep(),
        });
      })(),
    },
    expectedLines: [
      { label: "Гранитогрес до 60×60 см", amount: "175 €" },
      { label: "Герунг 45°", amount: "38,5 €" },
    ],
    // S5: T03 35 € × 5 m² = 175 €; D01 35 € × 1,1 л.м. = 38,5 €.
    total: "213,5 €",
  },
  {
    id: "S6",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT08",
        area: 3,
        patternId: "layStraight",
      }),
      preparation: {
        ...buildDemolitionQuantity("demolishFloor", 6),
        prompts: { debris: "yes" },
      },
    },
    expectedLines: [
      { label: "Дребен формат до 15×15 см", amount: "135 €" },
      { label: "Демонтаж на стари подови плочки", amount: "84 €" },
      { label: "Извозване и такси за депо", badge: "след оглед" },
    ],
    // S6: T08 45 € × 3 m² = 135 €; R02 14 € × 6 m² = 84 €; R05 after_onsite badge.
    total: "219 €",
  },
  {
    id: "S7",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT03",
        area: 20,
        patternId: "layDiagonal",
      }),
    },
    expectedLines: [
      { label: "Гранитогрес до 60×60 см", amount: "700 €" },
      { label: "Диагонал +20%", amount: "140 €" },
    ],
    // S7: T03 700 € + 20 % × 700 € = 140 € (C8-7).
    total: "840 €",
  },
  {
    id: "S8",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT03",
        area: 10,
        patternId: "layHerringbone",
      }),
    },
    expectedLines: [
      { label: "Гранитогрес до 60×60 см", amount: "350 €" },
      { label: "Рибена кост +30%", amount: "105 €" },
    ],
    // S8: T03 350 € + 30 % × 350 € = 105 € (C8-7).
    total: "455 €",
  },
  {
    id: "S9",
    committed: {
      formatAndArea: buildFormatAndArea({
        formatId: "formatT04",
        area: 12,
        patternId: "layStraight",
      }),
      preparation: (() => {
        const prep = goldenStepById(branch, "preparation");
        const substrateGroup = prep.groups.find(
          (group) => group.id === "substrate",
        );
        const primer = substrateGroup?.options.find(
          (option) => option.id === "primerP02",
        );
        if (substrateGroup === undefined || primer === undefined) {
          throw new Error("missing primerP02");
        }
        return selectOption({
          step: prep,
          group: substrateGroup,
          option: primer,
          prev: goldenEmptyStep(),
          measures: { area: 12 },
        });
      })(),
    },
    expectedLines: [
      { label: "Гранитогрес 60×120 см", amount: "420 €" },
      { label: "Грундиране, еднократно", amount: "24 €" },
    ],
    // S9: T04 420 €; P02 2 € × 12 m² (area from format step, C4.1-4) = 24 €.
    total: "444 €",
  },
];

// spec: C11-3
describe("interior golden scenarios S1–S9", () => {
  it.each(goldenScenarios)("$id matches draft lines and total", (scenario) => {
    expect.hasAssertions();
    assertGoldenDraftScenario(branch, scenario);
  });
});
