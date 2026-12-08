/**
 * @file answer helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  applyEscape,
  parseQuantityInput,
  resolveQuantityInputIssue,
  selectOption,
  setQuantity,
} from "@/contracts/calculator/answers";
import {
  areaBandEscapeStep,
  freshStepAnswers,
  quantityClearsGroupStep,
} from "../../helpers/calculatorFixtures";
import {
  expectClearsGroupClearsQuantities,
  expectCleanQuantitiesDropsEmpty,
  expectExclusiveReplace,
  expectExclusiveRepickClearsMeasure,
  expectExclusiveRepickClearsQuantity,
  expectMeasureOnSelect,
  expectMultipleDeselectClearsQuantity,
  expectSetQuantityExclusiveReplaces,
} from "./answersExpectations";

describe("answers — selection and escape", () => {
  // spec: C4.1-1
  it("selectOption replaces previous pick in exclusive groups", () => {
    expect.hasAssertions();
    expectExclusiveReplace();
  });

  // spec: C11-2
  it("applyClearsGroup clears quantities measures and other selections in the group", () => {
    expect.hasAssertions();
    expectClearsGroupClearsQuantities();
  });

  // spec: C4.1-3
  it("setQuantity after escape clears escapeId on the draft step", () => {
    const escape = areaBandEscapeStep().escape;
    const group = quantityClearsGroupStep().groups[0];
    const walls = group?.options[0];
    if (escape === undefined || group === undefined || walls === undefined) {
      throw new Error("missing fixture");
    }
    const escaped = applyEscape(escape, { ...freshStepAnswers() });
    const filled = setQuantity({
      optionId: walls.id,
      group,
      value: 2,
      prev: escaped,
    });
    expect(filled.escapeId).toBeUndefined();
    expect(filled.quantities[walls.id]).toBe(2);
  });

  // spec: C4.1-3
  it("applyEscape records escape and clears selections", () => {
    const escape = areaBandEscapeStep().escape;
    if (escape === undefined) {
      throw new Error("missing escape");
    }
    const escaped = applyEscape(escape, {
      selected: { g: ["a"] },
      quantities: { a: 2 },
      measures: { area: 15 },
    });
    expect(escaped.escapeId).toBe(escape.id);
    expect(escaped.selected).toEqual({});
    const again = applyEscape(escape, escaped);
    expect(again).toBe(escaped);
  });

  // spec: C4.1-4
  it("selectOption registers measureValue on the measure id", () => {
    expect.hasAssertions();
    expectMeasureOnSelect();
  });

  // spec: C4.1-4
  it("exclusive re-pick from an option with measureValue to another drops the old measure", () => {
    expect.hasAssertions();
    expectExclusiveRepickClearsMeasure();
  });

  // spec: C4.1-4
  it("multiple-group deselect of a quantity option drops its stored quantity", () => {
    expect.hasAssertions();
    expectMultipleDeselectClearsQuantity();
  });

  // spec: C4.1-4
  it("exclusive re-pick to another quantity option drops the previous quantity", () => {
    expect.hasAssertions();
    expectExclusiveRepickClearsQuantity();
  });
});

describe("answers — quantity parsing", () => {
  // spec: C4.5-1
  it("parseQuantityInput accepts comma and point decimals", () => {
    expect(parseQuantityInput("3,5")).toBe(3.5);
    expect(parseQuantityInput("3.5")).toBe(3.5);
    expect(parseQuantityInput("")).toBeUndefined();
    expect(parseQuantityInput("0")).toBeUndefined();
    expect(parseQuantityInput("abc")).toBeUndefined();
  });

  // spec: C4.5-4
  it("resolveQuantityInputIssue flags garbage and negative input as invalid", () => {
    const group = quantityClearsGroupStep().groups[0];
    if (group === undefined) {
      throw new Error("missing group");
    }
    expect(resolveQuantityInputIssue("", group)).toBe("empty");
    expect(resolveQuantityInputIssue("0,0", group)).toBe("empty");
    expect(resolveQuantityInputIssue("0.0", group)).toBe("empty");
    expect(resolveQuantityInputIssue("00", group)).toBe("empty");
    expect(resolveQuantityInputIssue("abc", group)).toBe("invalid");
    expect(resolveQuantityInputIssue("-2", group)).toBe("invalid");
    expect(resolveQuantityInputIssue("41", group)).toBe("aboveMax");
    expect(resolveQuantityInputIssue("0.75", group)).toBe("offStep");
    expect(resolveQuantityInputIssue("2", group)).toBeUndefined();
  });
});

describe("answers — setQuantity exclusive", () => {
  // spec: C4.1-1
  it("setQuantity in an exclusive group replaces the prior quantity option selection", () => {
    expect.hasAssertions();
    expectSetQuantityExclusiveReplaces();
  });
});

describe("answers — quantity cleanup", () => {
  // spec: C4.1-1
  it("selectOption toggles options in multiple groups", () => {
    const step = quantityClearsGroupStep();
    const group = step.groups[0];
    const walls = group?.options[0];
    if (group === undefined || walls === undefined) {
      throw new Error("missing fixture");
    }
    const selected = selectOption({
      group,
      option: walls,
      prev: { ...freshStepAnswers() },
    });
    expect(selected.selected[group.id]).toContain(walls.id);
    const deselected = selectOption({
      group,
      option: walls,
      prev: selected,
    });
    expect(deselected.selected[group.id] ?? []).not.toContain(walls.id);
  });

  // spec: C4.5-4
  it("cleanQuantities drops quantity selections with empty or zero values", () => {
    expect.hasAssertions();
    expectCleanQuantitiesDropsEmpty();
  });
});
