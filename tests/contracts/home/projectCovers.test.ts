/**
 * @file project cover index math (C14-10).
 */

import { describe, expect, it } from "vitest";

import {
  coverIndexFromScroll,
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
