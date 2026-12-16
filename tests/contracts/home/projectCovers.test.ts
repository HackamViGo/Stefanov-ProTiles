/**
 * @file project cover index math (C14-10).
 */

import { describe, expect, it } from "vitest";

import {
  coverIndexFromScroll,
  planCoverStep,
  wrapCoverIndex,
} from "@/contracts/home/projectCovers";

describe("wrapCoverIndex", () => {
  // spec: C14-10
  it("wraps both ways", () => {
    expect(wrapCoverIndex(-1, 4)).toBe(3);
    expect(wrapCoverIndex(4, 4)).toBe(0);
    expect(wrapCoverIndex(2, 4)).toBe(2);
  });
});

describe("coverIndexFromScroll", () => {
  // spec: C14-10
  it("rounds, clamps and survives a zero width", () => {
    expect(coverIndexFromScroll(610, 300, 4)).toBe(2);
    expect(coverIndexFromScroll(5000, 300, 4)).toBe(3);
    expect(coverIndexFromScroll(-10, 300, 4)).toBe(0);
    expect(coverIndexFromScroll(100, 0, 4)).toBe(0);
  });
});

describe("planCoverStep", () => {
  // spec: C14-10
  it("slides forward from the last cover onto the repeated first", () => {
    expect(planCoverStep(3, 1, 4)).toEqual({ jumpTo: null, target: 4 });
    expect(planCoverStep(1, 1, 4)).toEqual({ jumpTo: null, target: 2 });
  });

  // spec: C14-10
  it("jumps to the repeat, then slides back to the last cover", () => {
    expect(planCoverStep(0, -1, 4)).toEqual({ jumpTo: 4, target: 3 });
    expect(planCoverStep(2, -1, 4)).toEqual({ jumpTo: null, target: 1 });
  });

  // spec: C14-10
  it("never runs past the repeat and keeps a single cover still", () => {
    expect(planCoverStep(4, 1, 4)).toEqual({ jumpTo: null, target: 4 });
    expect(planCoverStep(0, 1, 1)).toEqual({ jumpTo: null, target: 0 });
  });
});
