/**
 * @file Interior branch flow and copy in committed JSON.
 */

import { describe, expect, it } from "vitest";

import { loadInteriorBranch } from "./loadCalculatorContent";

describe("interior.json flow", () => {
  // spec: C4.1-11
  it("keeps nudgeGroups on the format and area step", () => {
    const branch = loadInteriorBranch();
    const step = branch.steps.find((entry) => entry.id === "formatAndArea");
    expect(step?.nudgeGroups?.map((nudge) => nudge.groupId)).toEqual([
      "tileFormat",
      "layingPattern",
    ]);
  });

  // spec: C4.1-10
  it("defines the debris prompt that adds catalog line R05 on yes", () => {
    const branch = loadInteriorBranch();
    const prompt = branch.steps.find(
      (step) => step.id === "preparation",
    )?.prompt;
    expect(prompt?.yesAddsLineOf).toBe("R05");
    expect(prompt?.bodyBg).toContain("обобщението");
  });

  // spec: C4.1-7
  it("keeps Няма нужда от къртене as a clearsGroup choice", () => {
    const branch = loadInteriorBranch();
    const none = branch.steps
      .find((step) => step.id === "preparation")
      ?.groups.find((group) => group.id === "demolition")
      ?.options.find((option) => option.id === "demolitionNone");
    expect(none?.clearsGroup).toBe(true);
  });
});
