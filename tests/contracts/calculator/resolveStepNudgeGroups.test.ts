/**
 * @file resolveStepNudgeGroups helper.
 */

import { describe, expect, it } from "vitest";
import { resolveStepNudgeGroups } from "../../../src/contracts/calculator/resolveStepNudgeGroups";
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";

const baseStep: FlowDefinition["steps"][number] = {
  id: "s",
  questionBg: "Q",
  advance: "manual",
  groups: [],
  requiredGroups: [],
};

describe("resolveStepNudgeGroups", () => {
  it("prefers nudgeGroups over a single nudgeGroup", () => {
    const step = {
      ...baseStep,
      nudgeGroup: { groupId: "a", promptBg: "A" },
      nudgeGroups: [{ groupId: "b", promptBg: "B" }],
    };
    expect(resolveStepNudgeGroups(step)).toEqual([
      { groupId: "b", promptBg: "B" },
    ]);
  });

  it("falls back to nudgeGroup", () => {
    const step = {
      ...baseStep,
      nudgeGroup: { groupId: "layingPattern", promptBg: "Pick" },
    };
    expect(resolveStepNudgeGroups(step)).toEqual([
      { groupId: "layingPattern", promptBg: "Pick" },
    ]);
  });
});
