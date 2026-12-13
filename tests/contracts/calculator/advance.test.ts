/**
 * @file advance helper tests.
 */

import { describe, expect, it } from "vitest";

import { selectOption } from "@/contracts/calculator/answers";
import {
  findBlockingNudge,
  isGroupSatisfied,
  isStepSatisfied,
  shouldAutoAdvance,
} from "@/contracts/calculator/advance";
import {
  areaBandEscapeStep,
  freshStepAnswers,
  quantityClearsGroupStep,
} from "../../helpers/calculatorFixtures";
import { quantityAnswersWithWallsValue } from "./answersExpectations";

describe("advance — auto and required groups", () => {
  // spec: C4.1-2
  it("shouldAutoAdvance is true for satisfied auto steps only", () => {
    const step = areaBandEscapeStep();
    const group = step.groups[0];
    const option = group?.options[0];
    if (group === undefined || option === undefined) {
      throw new Error("missing fixture");
    }
    expect(shouldAutoAdvance(step, { ...freshStepAnswers() })).toBe(false);
    const answered = selectOption({
      measures: {},
      step,
      group,
      option,
      prev: { ...freshStepAnswers() },
    });
    expect(shouldAutoAdvance(step, answered)).toBe(true);
  });

  // spec: C4.1-5
  it("isStepSatisfied fails when a required group is empty", () => {
    const step = {
      ...quantityClearsGroupStep(),
      requiredGroups: ["demolitionItems"],
    };
    expect(isStepSatisfied(step, { ...freshStepAnswers() })).toBe(false);
  });

  // spec: C4.1-5
  it("isStepSatisfied treats manual steps with no required groups as satisfied", () => {
    const step = {
      ...quantityClearsGroupStep(),
      advance: "manual" as const,
      requiredGroups: [] as string[],
    };
    expect(isStepSatisfied(step, { ...freshStepAnswers() })).toBe(true);
  });
});

describe("advance — quantity satisfaction", () => {
  // spec: C4.5-4
  it("isGroupSatisfied rejects zero quantity on selected quantity cards", () => {
    const empty = quantityAnswersWithWallsValue(0);
    expect(isGroupSatisfied(empty.group, empty.answers)).toBe(false);
    const filled = quantityAnswersWithWallsValue(2);
    expect(isGroupSatisfied(filled.group, filled.answers)).toBe(true);
  });

  // spec: C4.1-8
  it("isGroupSatisfied enforces requireEveryQuantity when a quantity card is missing", () => {
    const baseGroup = quantityClearsGroupStep().groups[0];
    if (baseGroup === undefined) {
      throw new Error("missing group");
    }
    const group = {
      ...baseGroup,
      requireEveryQuantity: true as const,
      options: [
        ...baseGroup.options,
        {
          id: "demolishFloor",
          kind: "quantity" as const,
          catalogCode: "R02",
          unit: "m2" as const,
        },
      ],
    };
    const partial = quantityAnswersWithWallsValue(2);
    expect(isGroupSatisfied(group, partial.answers)).toBe(false);
  });

  // spec: C4.5-4
  it("isGroupSatisfied rejects quantities above group max", () => {
    const overMax = quantityAnswersWithWallsValue(50);
    expect(isGroupSatisfied(overMax.group, overMax.answers)).toBe(false);
  });

  // spec: C4.5-4
  it("isGroupSatisfied in exclusive groups validates the quantity option not merely selected.at(-1)", () => {
    const filled = quantityAnswersWithWallsValue(2);
    const exclusiveGroup = { ...filled.group, mode: "exclusive" as const };
    const doubleSelected = {
      ...filled.answers,
      selected: {
        [exclusiveGroup.id]: ["demolishWalls", "demolishFloor"],
      },
    };
    expect(isGroupSatisfied(exclusiveGroup, doubleSelected)).toBe(true);
  });
});

describe("advance — nudge groups", () => {
  // spec: C4.1-11
  it("findBlockingNudge returns the first empty nudge group once", () => {
    const step = {
      ...quantityClearsGroupStep(),
      nudgeGroups: [{ groupId: "demolitionItems", promptBg: "Add demolition" }],
    };
    expect(
      findBlockingNudge({
        step,
        answers: { ...freshStepAnswers() },
        dismissedNudgeGroupIds: {},
      })?.promptBg,
    ).toBe("Add demolition");
    expect(
      findBlockingNudge({
        step,
        answers: { ...freshStepAnswers() },
        dismissedNudgeGroupIds: { demolitionItems: true },
      }),
    ).toBeUndefined();
  });
});

describe("advance — escape", () => {
  // spec: C4.1-3
  it("isGroupSatisfied accepts escape without selections", () => {
    const step = areaBandEscapeStep();
    const escape = step.escape;
    if (escape === undefined) {
      throw new Error("missing escape");
    }
    const group = step.groups[0];
    if (group === undefined) {
      throw new Error("missing group");
    }
    expect(
      isGroupSatisfied(group, {
        ...freshStepAnswers(),
        escapeId: escape.id,
      }),
    ).toBe(true);
  });
});
