/**
 * @file guards list-of-prices.json parsing.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePricingCatalog } from "../../../src/logic/shared/parsePricingCatalog";
import { loadPricingCatalog } from "../../../src/logic/shared/loadPricingCatalog";

describe("parsePricingCatalog", () => {
  it("parses the committed catalog JSON", () => {
    const raw: unknown = JSON.parse(
      readFileSync("content/site/list-of-prices.json", "utf8"),
    );
    const catalog = parsePricingCatalog(raw);
    expect(catalog.tariffVersion).toBeTruthy();
    expect(catalog.items.length).toBeGreaterThan(0);
    expect(catalog.pricingRules?.stairs).toBeDefined();
  });

  it("rejects unknown section ids", () => {
    const raw = JSON.parse(
      readFileSync("content/site/list-of-prices.json", "utf8"),
    ) as Record<string, unknown> & { items: Record<string, unknown>[] };
    const items = raw["items"];
    items[0] = { ...items[0], section: "not-a-section" };
    expect(() => parsePricingCatalog(raw)).toThrow(/section/);
  });

  it("loadPricingCatalog matches parsePricingCatalog on Data", () => {
    const fromLoader = loadPricingCatalog();
    const raw: unknown = JSON.parse(
      readFileSync("content/site/list-of-prices.json", "utf8"),
    );
    expect(fromLoader).toEqual(parsePricingCatalog(raw));
  });
});
