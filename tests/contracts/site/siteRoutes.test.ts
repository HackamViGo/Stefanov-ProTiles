/**
 * @file public route contract tests.
 */

// design: seo-basics — Bulgarian public URLs

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  CALCULATOR_URL_SEGMENTS,
  SERVICE_URL_SEGMENTS,
  calculatorIdFromSegment,
  calculatorPath,
  serviceSlugFromSegment,
  servicePath,
} from "@/contracts/site/siteRoutes";
import { SERVICE_DETAIL_SLUGS } from "@/logic/services/serviceDetailSlugs";

const SEGMENT = /^[a-z][a-z0-9-]*$/;

describe("siteRoutes", () => {
  // spec: C15-2
  it("builds paths from internal ids", () => {
    expect(servicePath("bathroom")).toBe("/uslugi/banya");
    expect(calculatorPath()).toBe("/kalkulator");
    expect(calculatorPath("staircase")).toBe("/kalkulator/stalbishta");
  });

  // spec: C15-2
  it("maps segments back and rejects internal ids", () => {
    expect(serviceSlugFromSegment("stalbishta")).toBe("stairs");
    expect(serviceSlugFromSegment("stairs")).toBeUndefined();
    expect(calculatorIdFromSegment("stalbishta")).toBe("staircase");
    expect(calculatorIdFromSegment("staircase")).toBeUndefined();
    expect(calculatorIdFromSegment("nope")).toBeUndefined();
  });

  // spec: C15-2
  it("covers every service slug and calculator category with a unique segment", () => {
    const raw = readFileSync(
      join(process.cwd(), "content/calculator/calculator-page.json"),
      "utf8",
    );
    const parsed = JSON.parse(raw) as { categories: { id: string }[] };
    for (const slug of SERVICE_DETAIL_SLUGS) {
      expect(SERVICE_URL_SEGMENTS[slug]).toBeDefined();
    }
    for (const category of parsed.categories) {
      expect(CALCULATOR_URL_SEGMENTS[category.id]).toBeDefined();
    }
    for (const map of [SERVICE_URL_SEGMENTS, CALCULATOR_URL_SEGMENTS]) {
      const values = Object.values(map);
      expect(new Set(values).size).toBe(values.length);
      for (const value of values) {
        expect(value).toMatch(SEGMENT);
      }
    }
  });
});
