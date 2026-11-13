/**
 * @file page-hero.json keys stay aligned with parsePagesData (calculator hero is separate).
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePagesData } from "../../src/logic/shared/parsePagesData";

const PAGE_HERO_PATH = "content/site/page-hero.json";

describe("page-hero data contract", () => {
  it("top-level keys match parsePagesData routes", () => {
    const raw: unknown = JSON.parse(readFileSync(PAGE_HERO_PATH, "utf8"));
    parsePagesData(raw);
    const keys = Object.keys(raw as Record<string, unknown>).sort();
    expect(keys).toEqual([
      "about-us",
      "contacts",
      "price-list",
      "privacy-policy",
      "projects",
      "services",
    ]);
  });
});
