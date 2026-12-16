/**
 * @file sample reviews only on dev and preview (C14-8, ADR-0034).
 */

import { describe, expect, it } from "vitest";

import { parseTestimonialsData } from "@/logic/home/parseHomeData";
import {
  readDeployment,
  selectVisibleReviews,
} from "@/logic/home/selectVisibleReviews";

describe("readDeployment", () => {
  // spec: C14-8
  it.each([
    [{ NODE_ENV: "development" }, "development"],
    [{ NODE_ENV: "production", VERCEL_ENV: "preview" }, "preview"],
    [{ NODE_ENV: "production", VERCEL_ENV: "production" }, "production"],
    [{ NODE_ENV: "production" }, "production"],
    [{}, "production"],
  ])("%j is %s", (env, expected) => {
    expect(readDeployment(env)).toBe(expected);
  });
});

describe("selectVisibleReviews", () => {
  const sample = { quote: "q1", source: "s1", sample: true };
  const real = { quote: "q2", source: "s2", sample: false };

  // spec: C14-8
  it("keeps samples in development and preview", () => {
    expect(selectVisibleReviews([sample, real], "development")).toEqual([
      sample,
      real,
    ]);
    expect(selectVisibleReviews([sample, real], "preview")).toEqual([
      sample,
      real,
    ]);
  });

  // spec: C14-8
  it("drops samples in production and keeps a real review", () => {
    expect(selectVisibleReviews([sample, real], "production")).toEqual([real]);
    expect(selectVisibleReviews([sample], "production")).toEqual([]);
  });
});

describe("parseTestimonialsData", () => {
  const base = { sectionLabel: "l", items: [{ quote: "q", source: "s" }] };

  // spec: C14-8
  it("reads sample as a boolean", () => {
    const result = parseTestimonialsData({
      sectionLabel: "l",
      items: [{ quote: "q", source: "s", sample: true }],
    });
    expect(result.items).toEqual([{ quote: "q", source: "s", sample: true }]);
  });

  // spec: C14-8
  it.each([
    ["missing", undefined],
    ["a string", "true"],
  ])("throws when sample is %s", (_name, sample) => {
    expect(() =>
      parseTestimonialsData({
        ...base,
        items: [{ quote: "q", source: "s", sample }],
      }),
    ).toThrow(/sample/);
  });
});
