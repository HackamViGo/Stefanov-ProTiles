/**
 * @file answer helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  applyEscape,
  deselectQuantityOptionOnBlur,
  mergePendingQuantityStrings,
  parseQuantityInput,
  resolveQuantityInputIssue,
  selectOption,
  setPromptAnswer,
  setQuantity,
} from "@/contracts/calculator/answers";
import {
  areaBandEscapeStep,
  debrisPromptStep,
  freshStepAnswers,
  quantityClearsGroupStep,
  twoQuantityGroupStepGroups,
} from "../../helpers/calculatorFixtures";
import { bathroomDemolitionStepFixture } from "./bathroomDemolitionFixture";
import {
  expectClearsGroupClearsQuantities,
  expectCleanQuantitiesDropsEmpty,
  expectExclusiveReplace,
  expectExclusiveRepickClearsMeasure,
  expectSelectDropsEmptyQuantityPeers,
  expectExclusiveRepickClearsQuantity,
  expectMeasureOnSelect,
  expectMultipleDeselectClearsQuantity,
  expectSetQuantityExclusiveReplaces,
} from "./answersExpectations";

function quantityClearsWallsFixture() {
  const step = quantityClearsGroupStep();
  const group = step.groups[0];
  const walls = group?.options[0];
  if (group === undefined || walls === undefined) {
    throw new Error("missing fixture group");
  }
  return { step, group, walls };
}

describe("answers — selection and escape", () => {
  // spec: C4.1-1
  it("selectOption replaces previous pick in exclusive groups", () => {
    expect.hasAssertions();
    expectExclusiveReplace();
  });

  // spec: C4.1-7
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
      step: quantityClearsGroupStep(),
      optionId: walls.id,
      group,
      value: 2,
      prev: escaped,
    });
    expect(filled.escapeId).toBeUndefined();
    expect(filled.quantities[walls.id]).toBe(2);
  });

  // spec: C4.1-3
  it("applyEscape records escapeId and is idempotent on the same draft", () => {
    const escape = areaBandEscapeStep().escape;
    if (escape === undefined) {
      throw new Error("missing escape");
    }
    const prev = {
      selected: { g: ["a"] },
      quantities: { a: 2 },
      measures: { area: 15 },
    };
    const escaped = applyEscape(escape, prev);
    expect(escaped.escapeId).toBe(escape.id);
    const again = applyEscape(escape, escaped);
    expect(again).toBe(escaped);
  });
});

describe("answers — measures on select", () => {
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
  it("exclusive re-pick to another quantity option drops the previous quantity once the new value commits", () => {
    expect.hasAssertions();
    expectExclusiveRepickClearsQuantity();
  });
});

describe("answers — escape keeps prior picks", () => {
  // spec: C4.1-12
  it("applyEscape keeps existing selections quantities and measures", () => {
    const { step, group, walls, escape } = bathroomDemolitionStepFixture();
    const prev = setQuantity({
      step,
      optionId: walls.id,
      group,
      value: 6,
      prev: {
        ...freshStepAnswers(),
        selected: { [group.id]: [walls.id] },
        measures: { area: 25 },
      },
    });
    const escaped = applyEscape(escape, prev);
    expect(escaped.escapeId).toBe(escape.id);
    expect(escaped.selected).toEqual(prev.selected);
    expect(escaped.quantities).toEqual(prev.quantities);
    expect(escaped.measures).toEqual(prev.measures);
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

describe("answers — setQuantity multiple", () => {
  // spec: C4.5-4
  it("setQuantity keeps the card selected when the parsed value is temporarily empty", () => {
    const { demolitionGroup: group } = twoQuantityGroupStepGroups();
    const step = { ...quantityClearsGroupStep(), groups: [group] };
    const walls = group.options[0];
    if (walls === undefined) {
      throw new Error("missing walls option");
    }
    const afterSelect = selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: freshStepAnswers(),
    });
    const midEdit = setQuantity({
      step,
      optionId: walls.id,
      group,
      value: undefined,
      prev: afterSelect,
    });
    expect(midEdit.selected[group.id]).toContain(walls.id);
  });
});

describe("answers — multiple select", () => {
  // spec: C4.1-1
  it("selectOption toggles options in multiple groups", () => {
    const step = quantityClearsGroupStep();
    const group = step.groups[0];
    const walls = group?.options[0];
    if (group === undefined || walls === undefined) {
      throw new Error("missing fixture");
    }
    const selected = selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: { ...freshStepAnswers() },
    });
    expect(selected.selected[group.id]).toContain(walls.id);
    const deselected = selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: selected,
    });
    expect(deselected.selected[group.id] ?? []).not.toContain(walls.id);
  });
});

describe("answers — blur deselect", () => {
  // spec: C4.5-5
  it("deselectQuantityOptionOnBlur removes an empty quantity card", () => {
    const { step, group, walls } = quantityClearsWallsFixture();
    const selected = selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: freshStepAnswers(),
    });
    const next = deselectQuantityOptionOnBlur({
      step,
      group,
      option: walls,
      raw: "",
      prev: selected,
    });
    expect(next.selected[group.id] ?? []).not.toContain(walls.id);
    expect(next.quantities[walls.id]).toBeUndefined();
    const unchanged = deselectQuantityOptionOnBlur({
      step,
      group,
      option: walls,
      raw: "2",
      prev: setQuantity({
        step,
        optionId: walls.id,
        group,
        value: 2,
        prev: selected,
      }),
    });
    expect(unchanged.selected[group.id] ?? []).toContain(walls.id);
  });

  // spec: C4.5-5
  it("deselectQuantityOptionOnBlur leaves answers unchanged when the option is not selected", () => {
    const step = quantityClearsGroupStep();
    const group = step.groups[0];
    const walls = group?.options[0];
    if (group === undefined || walls === undefined) {
      throw new Error("missing fixture group");
    }
    const prev = freshStepAnswers();
    const next = deselectQuantityOptionOnBlur({
      step,
      group,
      option: walls,
      raw: "",
      prev,
    });
    expect(next).toBe(prev);
  });
});

describe("answers — pending quantity strings", () => {
  // spec: C4.2-3
  it("mergePendingQuantityStrings writes parsed text into draft quantities", () => {
    const { step, group, walls } = quantityClearsWallsFixture();
    const selected = selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: freshStepAnswers(),
    });
    expect(selected.quantities[walls.id]).toBeUndefined();
    const merged = mergePendingQuantityStrings(step, selected, {
      [walls.id]: "3",
    });
    expect(merged.quantities[walls.id]).toBe(3);
    const unchanged = mergePendingQuantityStrings(step, merged, {
      [walls.id]: "3",
    });
    expect(unchanged).toBe(merged);
  });
});

describe("answers — quantity cleanup", () => {
  // spec: C4.5-4
  it("cleanQuantities drops quantity selections with empty or zero values", () => {
    expect.hasAssertions();
    expectCleanQuantitiesDropsEmpty();
  });
});

describe("answers — quantity cleanup across groups", () => {
  // spec: C4.5-6
  it("selectOption drops empty quantity cards in every group (C4.5-6)", () => {
    expect.hasAssertions();
    expectSelectDropsEmptyQuantityPeers();
  });
});

describe("answers — prompt prune", () => {
  // spec: C4.1-10
  it("selectOption on clearsGroup prunes a stale debris prompt answer", () => {
    const step = debrisPromptStep();
    const group = step.groups[0];
    const walls = group?.options[0];
    const none = group?.options.find((option) => option.clearsGroup === true);
    if (group === undefined || walls === undefined || none === undefined) {
      throw new Error("missing debris fixture");
    }
    const withQuantity = setQuantity({
      step,
      optionId: walls.id,
      group,
      value: 3,
      prev: {
        ...freshStepAnswers(),
        selected: { [group.id]: [walls.id] },
      },
    });
    const withPrompt = setPromptAnswer({
      promptId: "debris",
      choice: "yes",
      prev: withQuantity,
    });
    const cleared = selectOption({
      measures: {},
      step,
      group,
      option: none,
      prev: withPrompt,
    });
    expect(cleared.quantities[walls.id]).toBeUndefined();
    expect(cleared.prompts?.["debris"]).toBeUndefined();
  });
});
