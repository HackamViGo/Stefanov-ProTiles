/**
 * @file QuestionBoard radio keyboard helpers (SPEC C4.1-6).
 */

import { describe, expect, it } from "vitest";

import {
  nextRadioTargetIndex,
  radioOptionTabIndex,
} from "@/contracts/calculator/questionBoardViewModel";

describe("questionBoardRadioKeyboard", () => {
  // spec: C4.1-6
  it("wraps arrow keys and pins home/end within the radio count", () => {
    expect(nextRadioTargetIndex("ArrowRight", 2, 4)).toBe(3);
    expect(nextRadioTargetIndex("ArrowDown", 3, 4)).toBe(0);
    expect(nextRadioTargetIndex("ArrowLeft", 0, 4)).toBe(3);
    expect(nextRadioTargetIndex("ArrowUp", 1, 4)).toBe(0);
    expect(nextRadioTargetIndex("Home", 2, 4)).toBe(0);
    expect(nextRadioTargetIndex("End", 1, 4)).toBe(3);
    expect(nextRadioTargetIndex("Enter", 1, 4)).toBeNull();
  });

  // spec: C4.1-6
  it("assigns one tab stop to the selected radio, else the first", () => {
    expect(radioOptionTabIndex(1, 1, 3)).toBe(0);
    expect(radioOptionTabIndex(0, 1, 3)).toBe(-1);
    expect(radioOptionTabIndex(0, -1, 3)).toBe(0);
    expect(radioOptionTabIndex(2, -1, 3)).toBe(-1);
  });
});
