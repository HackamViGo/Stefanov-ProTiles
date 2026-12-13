/**
 * @file trust data parser tests (C14-4).
 */

import { describe, expect, it } from "vitest";

import { parseTrustData } from "@/logic/home/parseHomeData";

function trustWith(lines: unknown): unknown {
  return { sectionLabel: "x", points: [{ title: "t", lines }] };
}

describe("parseTrustData", () => {
  // spec: C14-4
  it("returns points in JSON order with two lines each", () => {
    const result = parseTrustData({
      sectionLabel: "x",
      points: [
        { title: "a", lines: ["a1", "a2"] },
        { title: "b", lines: ["b1", "b2"] },
        { title: "c", lines: ["c1", "c2"] },
      ],
    });
    expect(result.points.map((p) => p.title)).toEqual(["a", "b", "c"]);
    expect(result.points[1]?.lines).toEqual(["b1", "b2"]);
  });

  // spec: C14-4
  it.each([
    ["one line", ["a"]],
    ["three lines", ["a", "b", "c"]],
    ["an empty line", ["a", ""]],
    ["a non-array", "ab"],
  ])("throws on %s", (_name, lines) => {
    expect(() => parseTrustData(trustWith(lines))).toThrow(/lines/);
  });
});
