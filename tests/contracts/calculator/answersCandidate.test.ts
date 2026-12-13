/**
 * @file exclusive candidate and check-square deselect tests (C4.5-6, C4.5-7).
 */

import { describe, expect, it } from "vitest";

import {
  deselectOption,
  deselectQuantityOptionOnBlur,
  isInvalidCandidateText,
  mergePendingQuantityStrings,
  selectOption,
  setQuantity,
} from "@/contracts/calculator/answers";
import type { BranchGroup, StepAnswers } from "@/contracts/calculator/types";

import { loadInteriorBranch } from "../../content/loadCalculatorContent";
import {
  goldenEmptyStep,
  goldenLineExpectations,
  goldenStepById,
  goldenSummaryView,
} from "./goldenScenarioKit";

const branch = loadInteriorBranch();
const step = goldenStepById(branch, "formatAndArea");

function tileFormat(): {
  group: BranchGroup;
  a: BranchGroup["options"][number];
  b: BranchGroup["options"][number];
  choice: BranchGroup["options"][number];
} {
  const group = step.groups.find((entry) => entry.id === "tileFormat");
  const a = group?.options.find((entry) => entry.id === "formatT03");
  const b = group?.options.find((entry) => entry.id === "formatT04");
  const choice = group?.options.find((entry) => entry.kind === "choice");
  if (
    group === undefined ||
    a === undefined ||
    b === undefined ||
    choice === undefined
  ) {
    throw new Error("missing tileFormat fixture");
  }
  return { group, a, b, choice };
}

function filledA(): StepAnswers {
  const { group, a } = tileFormat();
  return setQuantity({
    step,
    optionId: a.id,
    group,
    value: 12,
    prev: selectOption({
      measures: {},
      step,
      group,
      option: a,
      prev: goldenEmptyStep(),
    }),
  });
}

function withCandidate(): StepAnswers {
  const { group, b } = tileFormat();
  return selectOption({
    measures: {},
    step,
    group,
    option: b,
    prev: filledA(),
  });
}

function hasQuantity(group: BranchGroup): boolean {
  return group.options.some((option) => option.kind === "quantity");
}

function multipleQuantityFixture() {
  for (const prep of branch.steps) {
    const group = prep.groups.find(
      (entry) => entry.mode === "multiple" && hasQuantity(entry),
    );
    const option = group?.options.find((entry) => entry.kind === "quantity");
    if (group !== undefined && option !== undefined) {
      return { prep, group, option };
    }
  }
  throw new Error("missing multiple quantity group");
}

describe("answers — exclusive candidate", () => {
  // spec: C4.5-6
  it("candidateKeepsOld", () => {
    expect.hasAssertions();
    const { group } = tileFormat();
    const answers = withCandidate();
    expect(answers.selected[group.id]).toEqual(["formatT03", "formatT04"]);
    expect(answers.quantities["formatT03"]).toBe(12);
  });

  // spec: C4.5-6
  it("candidateCommitReplacesOld", () => {
    expect.hasAssertions();
    const { group, b } = tileFormat();
    const committed = mergePendingQuantityStrings(step, withCandidate(), {
      [b.id]: "8",
    });
    expect(committed.selected[group.id]).toEqual(["formatT04"]);
    expect(committed.quantities["formatT03"]).toBeUndefined();
    expect(committed.quantities["formatT04"]).toBe(8);
  });

  // spec: C4.5-6
  it("candidateLeftEmptyKeepsOld", () => {
    expect.hasAssertions();
    const { group, b } = tileFormat();
    const answers = deselectQuantityOptionOnBlur({
      step,
      group,
      option: b,
      raw: "",
      prev: withCandidate(),
    });
    expect(answers.selected[group.id]).toEqual(["formatT03"]);
    expect(answers.quantities["formatT03"]).toBe(12);
  });

  // spec: C4.5-6
  it("noCandidateWhenOldEmpty", () => {
    expect.hasAssertions();
    const { group, a, b } = tileFormat();
    const empty = selectOption({
      measures: {},
      step,
      group,
      option: a,
      prev: goldenEmptyStep(),
    });
    const answers = selectOption({
      measures: {},
      step,
      group,
      option: b,
      prev: empty,
    });
    expect(answers.selected[group.id]).toEqual(["formatT04"]);
  });
});

describe("answers — exclusive candidate edge cases", () => {
  // spec: C4.5-6
  it("invalidCandidateValueDoesNotReplaceOld", () => {
    expect.hasAssertions();
    const { group, b } = tileFormat();
    for (const raw of ["0.05", "5000", "1.234"]) {
      const answers = mergePendingQuantityStrings(step, withCandidate(), {
        [b.id]: raw,
      });
      expect(answers.selected[group.id]).toEqual(["formatT03", "formatT04"]);
      expect(answers.quantities["formatT03"]).toBe(12);
      expect(isInvalidCandidateText(group, b, withCandidate(), raw)).toBe(true);
    }
    expect(isInvalidCandidateText(group, b, withCandidate(), "8")).toBe(false);
  });

  // spec: C4.5-6
  it("choiceOptionStillExclusive", () => {
    expect.hasAssertions();
    const { group, choice } = tileFormat();
    const answers = selectOption({
      measures: {},
      step,
      group,
      option: choice,
      prev: filledA(),
    });
    expect(answers.selected[group.id]).toEqual([choice.id]);
    expect(answers.quantities["formatT03"]).toBeUndefined();
  });

  // spec: C4.5-6
  it("candidateMovesToAnotherCandidate", () => {
    expect.hasAssertions();
    const { group } = tileFormat();
    const other = group.options.find((entry) => entry.id === "formatT05");
    if (other === undefined) {
      throw new Error("missing formatT05");
    }
    const answers = selectOption({
      measures: {},
      step,
      group,
      option: other,
      prev: withCandidate(),
    });
    expect(answers.selected[group.id]).toEqual(["formatT03", "formatT05"]);
  });

  // spec: C4.5-6
  it("summaryIgnoresCandidate", () => {
    expect.hasAssertions();
    const withOpen = goldenSummaryView(branch, {
      formatAndArea: withCandidate(),
    });
    const without = goldenSummaryView(branch, { formatAndArea: filledA() });
    expect(goldenLineExpectations(withOpen)).toEqual(
      goldenLineExpectations(without),
    );
    expect(withOpen.total.value).toBe(without.total.value);
  });
});

describe("answers — check square deselect", () => {
  // spec: C4.5-7
  it("deselectOptionClears exclusive", () => {
    expect.hasAssertions();
    const { group, a } = tileFormat();
    const answers = deselectOption({
      step,
      group,
      option: a,
      prev: filledA(),
    });
    expect(answers.selected[group.id]).toEqual([]);
    expect(answers.quantities["formatT03"]).toBeUndefined();
  });

  // spec: C4.5-7
  it("deselectOptionClears multiple", () => {
    expect.hasAssertions();
    const { prep, group, option } = multipleQuantityFixture();
    const filled = setQuantity({
      step: prep,
      optionId: option.id,
      group,
      value: 3,
      prev: selectOption({
        measures: {},
        step: prep,
        group,
        option,
        prev: goldenEmptyStep(),
      }),
    });
    const answers = deselectOption({ step: prep, group, option, prev: filled });
    expect(answers.selected[group.id]).toEqual([]);
    expect(answers.quantities[option.id]).toBeUndefined();
  });
});
