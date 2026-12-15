/**
 * @file parsePageHeroBlock optional brand field (SPEC C3-7).
 */

import { describe, expect, it } from "vitest";

import { parsePageHeroBlock } from "@/logic/shared/parsePagesData";

const base = { eyebrow: "E", title: "T", lead: "L" };

describe("parsePageHeroBlock brand", () => {
  // spec: C3-7
  it("keeps a valid brand", () => {
    expect(parsePageHeroBlock({ ...base, brand: "B" }, "p").brand).toBe("B");
  });

  // spec: C3-7
  it("passes without brand", () => {
    expect(parsePageHeroBlock(base, "p").brand).toBeUndefined();
  });

  // spec: C3-7
  it("throws on an empty brand", () => {
    expect(() => parsePageHeroBlock({ ...base, brand: "" }, "p")).toThrow(
      /brand/,
    );
  });

  // spec: C3-7
  it("throws on a non-string brand", () => {
    expect(() => parsePageHeroBlock({ ...base, brand: 3 }, "p")).toThrow(
      /brand/,
    );
  });
});
