/**
 * @file shared expectations for answers.test.ts (keeps describe blocks short).
 */

import { expect } from "vitest";

import {
  applyClearsGroup,
  cleanQuantities,
  selectOption,
  setQuantity,
} from "@/contracts/calculator/answers";
import type { BranchGroup, StepAnswers } from "@/contracts/calculator/types";
import {
  areaBandEscapeStep,
  freshStepAnswers,
  quantityClearsGroupStep,
} from "../../helpers/calculatorFixtures";

function areaBandGroupOption(): {
  group: BranchGroup;
  optionA: BranchGroup["options"][number];
} {
  const group = areaBandEscapeStep().groups[0];
  const optionA = group?.options[0];
  if (group === undefined || optionA === undefined) {
    throw new Error("missing fixture");
  }
  return { group, optionA };
}

function exclusiveWallsFloorGroup(): {
  group: BranchGroup;
  walls: BranchGroup["options"][number];
  floor: BranchGroup["options"][number];
} {
  const walls = quantityClearsGroupStep().groups[0]?.options[0];
  if (walls === undefined) {
    throw new Error("missing fixture");
  }
  const floor = {
    id: "demolishFloor",
    kind: "quantity" as const,
    catalogCode: "R02",
    unit: "m2" as const,
  };
  return {
    walls,
    floor,
    group: {
      id: "exclusiveQty",
      mode: "exclusive",
      min: 0.5,
      max: 40,
      step: 0.5,
      options: [walls, floor],
    },
  };
}

function wallsQuantitySetup(value: number | undefined): {
  group: BranchGroup;
  walls: BranchGroup["options"][number];
  answers: StepAnswers;
} {
  const group = quantityClearsGroupStep().groups[0];
  const walls = group?.options[0];
  if (group === undefined || walls === undefined) {
    throw new Error("missing fixture");
  }
  let answers = selectOption({
    group,
    option: walls,
    prev: { ...freshStepAnswers() },
  });
  answers = setQuantity({
    optionId: walls.id,
    group,
    value,
    prev: answers,
  });
  return { group, walls, answers };
}

/**
 * Asserts exclusive selection replaces the prior pick.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectExclusiveReplace(): void {
  const { group, optionA } = areaBandGroupOption();
  const withFirst = selectOption({
    group,
    option: optionA,
    prev: { ...freshStepAnswers() },
  });
  const optionB = { ...optionA, id: "bandLarge", measureValue: 40 };
  const withSecond = selectOption({
    group,
    option: optionB,
    prev: withFirst,
  });
  expect(withSecond.selected[group.id]).toEqual(["bandLarge"]);
  expect(withSecond.measures["area"]).toBe(40);
}

/**
 * Asserts re-pick in exclusive groups drops the previous option quantity.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectExclusiveRepickClearsQuantity(): void {
  const { group, walls, floor } = exclusiveWallsFloorGroup();
  let answers: StepAnswers = selectOption({
    group,
    option: walls,
    prev: { ...freshStepAnswers() },
  });
  answers = setQuantity({
    optionId: walls.id,
    group,
    value: 5,
    prev: answers,
  });
  answers = selectOption({
    group,
    option: floor,
    prev: answers,
  });
  expect(answers.quantities[walls.id]).toBeUndefined();
}

/**
 * Asserts exclusive re-pick drops a measure left by the previous choice.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectExclusiveRepickClearsMeasure(): void {
  const { group: base, optionA } = areaBandGroupOption();
  const optionB = { ...optionA, id: "bandLarge", measureValue: 40 };
  const optionC = {
    ...optionA,
    id: "bandNoMeasure",
    catalogCode: "B02",
    measureId: undefined,
    measureValue: undefined,
  };
  const group: BranchGroup = {
    ...base,
    options: [optionA, optionB, optionC],
  };
  const withMeasure = selectOption({
    group,
    option: optionB,
    prev: selectOption({
      group,
      option: optionA,
      prev: { ...freshStepAnswers() },
    }),
  });
  expect(withMeasure.measures["area"]).toBe(40);
  const cleared = selectOption({ group, option: optionC, prev: withMeasure });
  expect(cleared.measures["area"]).toBeUndefined();
}

/**
 * Asserts deselect in multiple groups drops quantity on quantity options.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectMultipleDeselectClearsQuantity(): void {
  const { group, walls, answers } = wallsQuantitySetup(4);
  const deselected = selectOption({
    group,
    option: walls,
    prev: answers,
  });
  expect(deselected.quantities[walls.id]).toBeUndefined();
  expect(deselected.selected[group.id] ?? []).not.toContain(walls.id);
}

/**
 * Asserts clearsGroup wipes quantities and measures in the same group.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectClearsGroupClearsQuantities(): void {
  const step = quantityClearsGroupStep();
  const base = step.groups[0];
  const walls = base?.options[0];
  const none = base?.options[1];
  if (base === undefined || walls === undefined || none === undefined) {
    throw new Error("missing fixture");
  }
  const measurePick = {
    id: "measurePick",
    kind: "choice" as const,
    catalogCode: "M01",
    measureId: "area",
    measureValue: 12,
  };
  const group: BranchGroup = {
    ...base,
    options: [walls, measurePick, none],
  };
  let answers = selectOption({
    group,
    option: walls,
    prev: { ...freshStepAnswers() },
  });
  answers = setQuantity({
    optionId: walls.id,
    group,
    value: 5,
    prev: answers,
  });
  answers = selectOption({
    group,
    option: measurePick,
    prev: answers,
  });
  const cleared = applyClearsGroup(group, none.id, answers);
  expect(cleared.selected[group.id]).toEqual([none.id]);
  expect(cleared.quantities[walls.id]).toBeUndefined();
  expect(cleared.measures["area"]).toBeUndefined();
}

/**
 * Asserts measureValue is stored under measureId on select.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectMeasureOnSelect(): void {
  const group = areaBandEscapeStep().groups[0];
  const option = group?.options[0];
  if (group === undefined || option === undefined) {
    throw new Error("missing fixture");
  }
  const answers = selectOption({
    group,
    option,
    prev: { ...freshStepAnswers() },
  });
  expect(answers.measures["area"]).toBe(15);
}

/**
 * Builds demolition fixture answers with a wall quantity.
 *
 * @param value - Parsed quantity; undefined clears the field.
 * @returns Group definition and answers for the walls option.
 * @throws {Error} When fixture data is missing.
 */
export function quantityAnswersWithWallsValue(value: number | undefined): {
  group: BranchGroup;
  answers: StepAnswers;
} {
  const { group, answers } = wallsQuantitySetup(value);
  return { group, answers };
}

/**
 * Asserts setQuantity in an exclusive group replaces the prior quantity card.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectSetQuantityExclusiveReplaces(): void {
  const { group, walls, floor } = exclusiveWallsFloorGroup();
  const afterWalls = setQuantity({
    optionId: walls.id,
    group,
    value: 5,
    prev: selectOption({
      group,
      option: walls,
      prev: { ...freshStepAnswers() },
    }),
  });
  const answers = setQuantity({
    optionId: floor.id,
    group,
    value: 2,
    prev: afterWalls,
  });
  expect(answers.selected[group.id]).toEqual([floor.id]);
  expect(answers.quantities[walls.id]).toBeUndefined();
  expect(answers.quantities[floor.id]).toBe(2);
}

/**
 * Asserts cleanQuantities unmarks empty quantity cards.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectCleanQuantitiesDropsEmpty(): void {
  const step = quantityClearsGroupStep();
  const { group, answers } = quantityAnswersWithWallsValue(undefined);
  const walls = group.options[0];
  if (walls === undefined) {
    throw new Error("missing fixture");
  }
  const cleaned = cleanQuantities(step, answers);
  expect(cleaned.selected[group.id] ?? []).not.toContain(walls.id);
}
