/**
 * @file parseFlowStepFields helpers.
 */

import { describe, expect, it } from "vitest";
import { readRequiredGroups } from "../../../src/logic/calculator/parseFlowStepFields";

describe("readRequiredGroups", () => {
  it("returns empty list when absent", () => {
    expect(readRequiredGroups({})).toEqual([]);
  });

  it("throws when requiredGroups is not an array", () => {
    expect(() => readRequiredGroups({ requiredGroups: "x" })).toThrow(/array/);
  });

  it("throws when an entry is not a string", () => {
    expect(() => readRequiredGroups({ requiredGroups: [1] })).toThrow(/string/);
  });
});
