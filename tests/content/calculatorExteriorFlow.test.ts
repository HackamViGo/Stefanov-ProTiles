/**
 * @file Exterior path field and step shape in committed JSON.
 */

import { describe, expect, it } from "vitest";

import { filterVisibleSteps } from "@/contracts/calculator/flow";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";

import { loadExteriorBranch } from "./loadCalculatorContent";

const emptyAnswers = (): StepAnswers => ({
  selected: {},
  quantities: {},
  measures: {},
});

describe("exterior.json path wiring", () => {
  // spec: C5-2
  it("uses materialPick and path fields for tiles, raised and stone", () => {
    const branch = loadExteriorBranch();
    expect(branch.steps[0]?.id).toBe("materialPick");
    const material = branch.steps[0]?.groups[0]?.options ?? [];
    expect(material.map((option) => option.id).sort()).toEqual([
      "raised",
      "stone",
      "tiles",
    ]);
    const pathSteps = branch.steps.filter((step) => step.path !== undefined);
    expect(new Set(pathSteps.map((step) => step.path))).toEqual(
      new Set(["tiles", "raised", "stone"]),
    );
  });
});

describe("exterior.json visible steps", () => {
  // spec: C5-4
  it("merges stone preparation into one step with four visible stone steps", () => {
    const branch = loadExteriorBranch();
    expect(branch.steps.some((step) => step.id === "stonePrepFinish")).toBe(
      true,
    );
    expect(branch.steps.some((step) => step.id === "stoneBasePrep")).toBe(
      false,
    );
    const committed: CommittedAnswers = {
      materialPick: {
        ...emptyAnswers(),
        selected: { material: ["stone"] },
      },
    };
    const visible = filterVisibleSteps(branch.steps, committed);
    expect(visible.map((step) => step.id)).toEqual([
      "materialPick",
      "stonePlacementKind",
      "stoneThicknessArea",
      "stonePrepFinish",
    ]);
  });

  // spec: C5-4
  it("shows four raised-path steps after materialPick", () => {
    const branch = loadExteriorBranch();
    const committed: CommittedAnswers = {
      materialPick: {
        ...emptyAnswers(),
        selected: { material: ["raised"] },
      },
    };
    const visible = filterVisibleSteps(branch.steps, committed);
    expect(visible.map((step) => step.id)).toEqual([
      "materialPick",
      "raisedAreaHeight",
      "raisedBaseState",
      "raisedSideDetails",
    ]);
  });

  // spec: C5-3
  it("shows three tiles-path steps after materialPick", () => {
    const branch = loadExteriorBranch();
    const committed: CommittedAnswers = {
      materialPick: {
        ...emptyAnswers(),
        selected: { material: ["tiles"] },
      },
    };
    const visible = filterVisibleSteps(branch.steps, committed);
    expect(visible.map((step) => step.id)).toEqual([
      "materialPick",
      "tilesObjectType",
      "tilesFormatArea",
      "tilesPrepFinish",
    ]);
  });
});

describe("exterior.json step copy", () => {
  // spec: C10-8
  it("keeps the approved debris prompt copy on the tiles prep step", () => {
    const branch = loadExteriorBranch();
    const prep = branch.steps.find((step) => step.id === "tilesPrepFinish");
    expect(prep?.prompt?.titleBg).toBe("Да включим ли извозване на отпадъка?");
    expect(prep?.prompt?.bodyBg).toBe(
      "При къртене обикновено остава строителен отпадък. При „Да“ добавяме отделна позиция в обобщението за извозване и такси за депо — с индивидуална стойност след уточнение.",
    );
  });
});
