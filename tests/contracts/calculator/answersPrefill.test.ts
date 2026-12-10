/**
 * @file substrate quantity prefill tests (C4.5-8).
 */

import { describe, expect, it } from "vitest";

import {
  resolvePrefillQuantity,
  selectOption,
  setQuantity,
} from "@/contracts/calculator/answers";

import { loadInteriorBranch } from "../../content/loadCalculatorContent";
import {
  goldenEmptyStep,
  goldenStepById,
  goldenSummaryView,
} from "./goldenScenarioKit";

const branch = loadInteriorBranch();
const step = goldenStepById(branch, "preparation");
const group = step.groups.find((entry) => entry.id === "substrate");
const primer = group?.options.find((entry) => entry.id === "primerP02");
if (group === undefined || primer === undefined) {
  throw new Error("missing substrate group or primerP02");
}

describe("substrate prefill", () => {
  // spec: C4.5-8
  it("resolvePrefillQuantity returns only a positive measure", () => {
    expect(resolvePrefillQuantity(primer, { area: 24 })).toBe(24);
    expect(resolvePrefillQuantity(primer, {})).toBeUndefined();
    expect(resolvePrefillQuantity(primer, { area: 0 })).toBeUndefined();
  });

  // spec: C4.5-8
  it("selecting P02 with area 24 prefills the quantity", () => {
    const next = selectOption({
      step,
      group,
      option: primer,
      prev: goldenEmptyStep(),
      measures: { area: 24 },
    });
    expect(next.selected["substrate"]).toEqual(["primerP02"]);
    expect(next.quantities["primerP02"]).toBe(24);
  });

  // spec: C4.5-8
  it("without an area the card stays selected with an empty field", () => {
    const next = selectOption({
      step,
      group,
      option: primer,
      prev: goldenEmptyStep(),
      measures: {},
    });
    expect(next.selected["substrate"]).toEqual(["primerP02"]);
    expect(next.quantities["primerP02"]).toBeUndefined();
  });

  // spec: C4.5-8
  it("an edited value is kept when the card is selected again", () => {
    const edited = setQuantity({
      step,
      group,
      optionId: "primerP02",
      value: 10,
      prev: {
        ...goldenEmptyStep(),
        selected: { substrate: ["primerP02"] },
      },
    });
    const next = selectOption({
      step,
      group,
      option: group.options.find((entry) => entry.id === "cleanP03") ?? primer,
      prev: edited,
      measures: { area: 24 },
    });
    expect(next.quantities["primerP02"]).toBe(10);
    expect(next.quantities["cleanP03"]).toBe(24);
  });
});

describe("substrate prefill pricing", () => {
  // spec: C4.5-8
  it("prices the P02 line as the quantity times the unit price", () => {
    const formatStep = goldenStepById(branch, "formatAndArea");
    const tileGroup = formatStep.groups.find(
      (entry) => entry.id === "tileFormat",
    );
    const t03 = tileGroup?.options.find((entry) => entry.id === "formatT03");
    if (tileGroup === undefined || t03 === undefined) {
      throw new Error("missing tile format option");
    }
    const formatAnswers = setQuantity({
      step: formatStep,
      group: tileGroup,
      optionId: t03.id,
      value: 24,
      prev: { ...goldenEmptyStep(), selected: { tileFormat: [t03.id] } },
    });
    const prep = selectOption({
      step,
      group,
      option: primer,
      prev: goldenEmptyStep(),
      measures: { area: 24 },
    });
    const view = goldenSummaryView(branch, {
      formatAndArea: formatAnswers,
      preparation: prep,
    });
    // P02 is 2 EUR per m2: 24 m2 gives 48 EUR, as the old quantityFrom result.
    expect(view.lines.some((line) => line.amount === "48 €")).toBe(true);
  });
});
