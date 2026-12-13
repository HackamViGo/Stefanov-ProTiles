/**
 * @file Staircase branch dimensions and finishing groups in JSON.
 */

import { describe, expect, it } from "vitest";

import { selectOption } from "@/contracts/calculator/answers";
import {
  goldenEmptyStep,
  goldenStepById,
} from "../contracts/calculator/goldenScenarioKit";
import { loadStaircaseBranch } from "./loadCalculatorContent";

describe("staircase.json flow", () => {
  // spec: C4.5-6
  it("selectOption across plinth and treatment drops empty quantity cards", () => {
    const branch = loadStaircaseBranch();
    const finishing = goldenStepById(branch, "finishing");
    const plinthGroup = finishing.groups.find((group) => group.id === "plinth");
    const treatmentGroup = finishing.groups.find(
      (group) => group.id === "treatment",
    );
    const plinthD17 = plinthGroup?.options.find(
      (option) => option.id === "plinthD17",
    );
    const siliconeF03 = treatmentGroup?.options.find(
      (option) => option.id === "siliconeF03",
    );
    if (
      plinthGroup === undefined ||
      treatmentGroup === undefined ||
      plinthD17 === undefined ||
      siliconeF03 === undefined
    ) {
      throw new Error("missing finishing options");
    }
    const withPlinth = selectOption({
      measures: {},
      step: finishing,
      group: plinthGroup,
      option: plinthD17,
      prev: goldenEmptyStep(),
    });
    const withTreatment = selectOption({
      measures: {},
      step: finishing,
      group: treatmentGroup,
      option: siliconeF03,
      prev: withPlinth,
    });
    expect(withTreatment.selected[plinthGroup.id]).toEqual([]);
    expect(withTreatment.selected[treatmentGroup.id]).toEqual([siliconeF03.id]);
  });

  // spec: C4.1-11
  it("keeps nudgeGroups on the dimensions step", () => {
    const branch = loadStaircaseBranch();
    const dimensions = branch.steps.find((step) => step.id === "dimensions");
    expect(dimensions?.nudgeGroups?.length).toBeGreaterThan(0);
  });
});
