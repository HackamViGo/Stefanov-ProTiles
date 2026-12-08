/**
 * @file shared price label builder tests.
 */

import { describe, expect, it } from "vitest";

import { buildPriceLabel } from "@/contracts/pricing/buildPriceLabel";
import type { CatalogItem } from "@/contracts/pricing/catalogSchema";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";

describe("buildPriceLabel — priced rows", () => {
  // spec: P3-1
  it("shows unit price with its unit for priced rows", () => {
    expect(
      buildPriceLabel(
        {
          code: "X01",
          titleBg: "Flat",
          unit: "fixed",
          laborPriceKind: "priced",
          visibility: "public",
          section: "bathroom",
          amountMinor: 5000,
        },
        labels,
      ),
    ).toEqual({ mode: "amount", text: "50 €" });
    const item: CatalogItem = {
      code: "T01",
      titleBg: "Tile",
      unit: "m2",
      laborPriceKind: "priced",
      visibility: "public",
      section: "tile",
      amountMinor: 3200,
    };
    expect(buildPriceLabel(item, labels)).toEqual({
      mode: "amount",
      text: "32 € / m²",
    });
  });
});

describe("buildPriceLabel — from_price rows", () => {
  // spec: P3-2
  it("prefixes from_price rows with от", () => {
    const item: CatalogItem = {
      code: "B01",
      titleBg: "Bath",
      unit: "fixed",
      laborPriceKind: "from_price",
      visibility: "public",
      section: "bathroom",
      amountMinor: 150000,
    };
    expect(buildPriceLabel(item, labels)).toEqual({
      mode: "amount",
      text: "от 1500 €",
    });
  });

  // spec: C8-6
  it("keeps the от prefix on from_price amounts", () => {
    const item: CatalogItem = {
      code: "D15",
      titleBg: "Sill",
      unit: "item",
      laborPriceKind: "from_price",
      visibility: "public",
      section: "detail",
      amountMinor: 3500,
    };
    expect(buildPriceLabel(item, labels)).toMatchObject({
      mode: "amount",
      text: "от 35 € / бр.",
    });
  });
});

describe("buildPriceLabel — badge rows", () => {
  // spec: P3-3
  it("returns a badge without euros for inspection rows", () => {
    const item: CatalogItem = {
      code: "B07",
      titleBg: "Other",
      unit: "fixed",
      laborPriceKind: "inspection_required",
      visibility: "public",
      section: "bathroom",
    };
    const cell = buildPriceLabel(item, labels);
    expect(cell).toEqual({
      mode: "badge",
      variant: "inspection",
      label: "след оглед",
    });
    expect(JSON.stringify(cell)).not.toMatch(/€/);
  });
});

describe("buildPriceLabel — laborPriceCatalogBg", () => {
  const catalogBg = "каталожен текст";
  const kinds: CatalogItem["laborPriceKind"][] = [
    "priced",
    "from_price",
    "included_in_package",
    "complimentary_labor",
    "inspection_required",
    "quotation_required",
  ];

  // spec: P3-4
  it("prefers laborPriceCatalogBg over a numeric price for every kind", () => {
    for (const laborPriceKind of kinds) {
      const item = {
        code: `C-${laborPriceKind}`,
        titleBg: "Row",
        unit: laborPriceKind === "priced" ? "m2" : "fixed",
        laborPriceKind,
        laborPriceCatalogBg: catalogBg,
        visibility: "public",
        section: "tile",
        ...(laborPriceKind === "priced" || laborPriceKind === "from_price"
          ? { amountMinor: 3200 }
          : {}),
      } as CatalogItem;
      const cell = buildPriceLabel(item, labels);
      expect(cell.mode).toBe("catalogLabel");
      expect(cell).toMatchObject({ text: catalogBg });
      expect(JSON.stringify(cell)).not.toMatch(/€|\d/);
    }
  });
});
