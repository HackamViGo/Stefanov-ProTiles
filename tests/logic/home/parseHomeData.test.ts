/**
 * @file trust data parser tests (C14-4).
 */

import { describe, expect, it } from "vitest";

import { parseHomeData, parseTrustData } from "@/logic/home/parseHomeData";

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

function homeWithIcon(icon: unknown): unknown {
  const str = "x";
  return {
    hero: {
      label: str,
      titleLead: str,
      titleSecond: str,
      titleItalic: str,
      text: str,
      primaryLabel: str,
      primaryHref: str,
      secondaryLabel: str,
      secondaryHref: str,
      chip: str,
      photoSrc: str,
      photoAlt: str,
    },
    process: {
      label: str,
      title: str,
      text: str,
      photoSrc: str,
      photoAlt: str,
      moreHref: str,
      moreLabel: str,
      stepLabel: "Стъпка",
      steps: [{ title: str, text: str, icon }],
    },
    finalCta: {
      label: str,
      title: str,
      titleItalic: str,
      primaryLabel: str,
      primaryHref: str,
      secondaryLabel: str,
      secondaryHref: str,
    },
  };
}

describe("parseHomeData process icons", () => {
  // spec: C14-6
  it("accepts a known icon", () => {
    const result = parseHomeData(homeWithIcon("step-final"));
    expect(result.process.steps[0]?.icon).toBe("step-final");
    expect(result.process.stepLabel).toBe("Стъпка");
  });

  // spec: C14-6
  it("throws on an unknown icon and names the path and allowed values", () => {
    expect(() => parseHomeData(homeWithIcon("step-nope"))).toThrow(
      /process\.steps\[0\]\.icon.*step-inspection/,
    );
  });
});
