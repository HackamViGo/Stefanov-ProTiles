/**
 * @file parsePrivacyPolicyData validation behavior.
 */

import { describe, expect, it } from "vitest";
import { parsePrivacyPolicyData } from "@/logic/privacy-policy/parsePrivacyPolicyData";

describe("parsePrivacyPolicyData", () => {
  it("returns non-empty paragraphs", () => {
    const result = parsePrivacyPolicyData({
      paragraphs: ["Policy section one."],
    });
    expect(result.paragraphs).toEqual(["Policy section one."]);
  });

  it("rejects non-arrays and empty paragraph lists", () => {
    expect(() => parsePrivacyPolicyData({ paragraphs: null })).toThrow(
      /must be an array/,
    );
    expect(() => parsePrivacyPolicyData({ paragraphs: [] })).toThrow(
      /at least one/,
    );
    expect(() => parsePrivacyPolicyData({ paragraphs: [""] })).toThrow(
      /paragraphs\[0\]/,
    );
  });

  it("rejects non-object root", () => {
    expect(() => parsePrivacyPolicyData(null)).toThrow(/must be a JSON object/);
  });
});
