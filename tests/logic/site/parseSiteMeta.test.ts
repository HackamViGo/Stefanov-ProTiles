/**
 * @file site-meta.json parser contract.
 */

import { describe, expect, it } from "vitest";
import { readContentJson } from "../../../src/logic/shared/readContentJson";
import { parseSiteMeta } from "../../../src/logic/site/parseSiteMeta";

describe("parseSiteMeta", () => {
  it("parses committed content/site/site-meta.json", () => {
    const raw = readContentJson("content/site/site-meta.json");
    const meta = parseSiteMeta(raw);
    expect(meta.siteName.trim().length).toBeGreaterThan(0);
    expect(meta.description.trim().length).toBeGreaterThan(0);
    for (const key of [
      "home",
      "services",
      "projects",
      "about-us",
      "privacy-policy",
      "price-list",
      "contacts",
      "calculator",
    ] as const) {
      expect(meta.documentTitles[key].trim().length).toBeGreaterThan(0);
    }
  });

  it("rejects missing document title keys", () => {
    expect(() =>
      parseSiteMeta({
        siteName: "X",
        description: "Y",
        documentTitles: { home: "Home" },
      }),
    ).toThrow(/documentTitles/);
  });
});
