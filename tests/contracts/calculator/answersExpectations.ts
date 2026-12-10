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
import type {
  BranchGroup,
  BranchStep,
  StepAnswers,
} from "@/contracts/calculator/types";
import {
  areaBandEscapeStep,
  freshStepAnswers,
  quantityClearsGroupStep,
  twoQuantityGroupStepGroups,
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

function answersAfterSelectAndQuantity(input: {
  step: BranchStep;
  group: BranchGroup;
  option: BranchGroup["options"][number];
  value: number;
  prev?: StepAnswers;
}): StepAnswers {
  const base = input.prev ?? { ...freshStepAnswers() };
  return setQuantity({
    step: input.step,
    optionId: input.option.id,
    group: input.group,
    value: input.value,
    prev: selectOption({
      measures: {},
      step: input.step,
      group: input.group,
      option: input.option,
      prev: base,
    }),
  });
}

function stepWithSingleGroup(group: BranchGroup): BranchStep {
  return { ...quantityClearsGroupStep(), groups: [group] };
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
  step: BranchStep;
  group: BranchGroup;
  walls: BranchGroup["options"][number];
  answers: StepAnswers;
} {
  const step = quantityClearsGroupStep();
  const group = step.groups[0];
  const walls = group?.options[0];
  if (group === undefined || walls === undefined) {
    throw new Error("missing fixture");
  }
  let answers = selectOption({
    measures: {},
    step,
    group,
    option: walls,
    prev: { ...freshStepAnswers() },
  });
  answers = setQuantity({
    step,
    optionId: walls.id,
    group,
    value,
    prev: answers,
  });
  return { step, group, walls, answers };
}

/**
 * Asserts exclusive selection replaces the prior pick.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectExclusiveReplace(): void {
  const step = areaBandEscapeStep();
  const { group, optionA } = areaBandGroupOption();
  const withFirst = selectOption({
    measures: {},
    step,
    group,
    option: optionA,
    prev: { ...freshStepAnswers() },
  });
  const optionB = { ...optionA, id: "bandLarge", measureValue: 40 };
  const withSecond = selectOption({
    measures: {},
    step,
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
  const step = stepWithSingleGroup(group);
  let answers = answersAfterSelectAndQuantity({
    step,
    group,
    option: walls,
    value: 5,
  });
  answers = selectOption({
    measures: {},
    step,
    group,
    option: floor,
    prev: answers,
  });
  // C4.5-6: the old value stays until the new card commits a positive value.
  expect(answers.quantities[walls.id]).toBe(5);
  answers = setQuantity({
    step,
    optionId: floor.id,
    group,
    value: 2,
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
  const step = { ...areaBandEscapeStep(), groups: [group] };
  const withMeasure = selectOption({
    measures: {},
    step,
    group,
    option: optionB,
    prev: selectOption({
      measures: {},
      step,
      group,
      option: optionA,
      prev: { ...freshStepAnswers() },
    }),
  });
  expect(withMeasure.measures["area"]).toBe(40);
  const cleared = selectOption({
    measures: {},
    step,
    group,
    option: optionC,
    prev: withMeasure,
  });
  expect(cleared.measures["area"]).toBeUndefined();
}

/**
 * Asserts deselect in multiple groups drops quantity on quantity options.
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectMultipleDeselectClearsQuantity(): void {
  const { step, group, walls, answers } = wallsQuantitySetup(4);
  const deselected = selectOption({
    measures: {},
    step,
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
  const baseStep = quantityClearsGroupStep();
  const base = baseStep.groups[0];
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
  const step = stepWithSingleGroup(group);
  const answers = selectOption({
    measures: {},
    step,
    group,
    option: measurePick,
    prev: answersAfterSelectAndQuantity({
      step,
      group,
      option: walls,
      value: 5,
    }),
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
  const step = areaBandEscapeStep();
  const group = step.groups[0];
  const option = group?.options[0];
  if (group === undefined || option === undefined) {
    throw new Error("missing fixture");
  }
  const answers = selectOption({
    measures: {},
    step,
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
  const step = stepWithSingleGroup(group);
  const afterWalls = setQuantity({
    step,
    optionId: walls.id,
    group,
    value: 5,
    prev: selectOption({
      measures: {},
      step,
      group,
      option: walls,
      prev: { ...freshStepAnswers() },
    }),
  });
  const answers = setQuantity({
    step,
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

/**
 * Asserts selecting one quantity card drops empty peers (SPEC C4.5-6).
 *
 * @throws {Error} When fixture data is missing.
 */
export function expectSelectDropsEmptyQuantityPeers(): void {
  const step = {
    ...quantityClearsGroupStep(),
    groups: twoQuantityGroupStepGroups().groups,
  };
  const { demolitionGroup, dimensionsGroup } = twoQuantityGroupStepGroups();
  const walls = demolitionGroup.options[0];
  const treadCount = dimensionsGroup.options[0];
  const treadWidth = dimensionsGroup.options[1];
  if (
    walls === undefined ||
    treadCount === undefined ||
    treadWidth === undefined
  ) {
    throw new Error("missing fixture options");
  }
  const afterPickCount = setQuantity({
    step,
    optionId: treadCount.id,
    group: dimensionsGroup,
    value: 12,
    prev: selectOption({
      measures: {},
      step,
      group: dimensionsGroup,
      option: treadCount,
      prev: selectOption({
        measures: {},
        step,
        group: demolitionGroup,
        option: walls,
        prev: { ...freshStepAnswers() },
      }),
    }),
  });
  const withEmptyWidth = selectOption({
    measures: {},
    step,
    group: dimensionsGroup,
    option: treadWidth,
    prev: afterPickCount,
  });
  expect(withEmptyWidth.selected[demolitionGroup.id]).toEqual([]);
  expect(withEmptyWidth.selected[dimensionsGroup.id]).toEqual([
    treadCount.id,
    treadWidth.id,
  ]);
}
