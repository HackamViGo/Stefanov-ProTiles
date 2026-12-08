/**
 * @file catalog helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  buildQuantityNote,
  fillCountTemplate,
  resolveLineLabel,
} from "@/contracts/calculator/catalog";
import { materializeLine } from "@/contracts/calculator/summary";
import type { CatalogItem } from "@/contracts/pricing/catalogSchema";
import { formatMinorEur } from "@/contracts/pricing/formatMinorEur";
import {
  calculatorCatalogIndex,
  quantityClearsGroupStep,
} from "../../helpers/calculatorFixtures";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";

function fromPrefixed(amountMinor: number): string {
  return `${labels.catalog.prefixFrom}${formatMinorEur(amountMinor)}`;
}

describe("catalog — resolveLineLabel", () => {
  // spec: C8-4
  it("returns catalog titleBg for coded options", () => {
    const index = calculatorCatalogIndex();
    const group = quantityClearsGroupStep().groups[0];
    const option = group?.options[0];
    if (option === undefined) {
      throw new Error("missing option");
    }
    expect(resolveLineLabel(option, index)).toBe("Wall demolition");
    expect(
      resolveLineLabel(
        { id: "none", kind: "choice", titleBg: "Branch title" },
        index,
      ),
    ).toBe("Branch title");
  });
});

describe("catalog — buildQuantityNote quantity breakdown", () => {
  // spec: C8-2
  it("formats unit price times quantity equals amount via summary rounding", () => {
    const index = calculatorCatalogIndex();
    const group = quantityClearsGroupStep().groups[0];
    const option = group?.options[0];
    if (option === undefined) {
      throw new Error("missing option");
    }
    const item = index["R01"];
    if (item === undefined) {
      throw new Error("missing R01");
    }
    const line = materializeLine({
      item,
      option,
      answers: {
        selected: { demolitionItems: [option.id] },
        quantities: { [option.id]: 2.5 },
        measures: {},
      },
      index,
      labels,
    });
    expect(line?.note).toBe(
      `15 € / m² × 2,5 m²${labels.catalog.quantityEqualsSeparator}37,5 €`,
    );
    if (line?.roundedMinor === undefined) {
      throw new Error("missing rounded total");
    }
    expect(line.note).toBe(
      buildQuantityNote({
        item,
        quantity: 2.5,
        labels,
        lineTotalMinor: line.roundedMinor,
      }),
    );
  });
});

describe("catalog — buildQuantityNote fixed rows", () => {
  // spec: C8-6
  it("buildQuantityNote omits notes on from_price and fixed rows", () => {
    const fromPrice: CatalogItem = {
      code: "S01",
      titleBg: "Stone",
      unit: "fixed",
      laborPriceKind: "from_price",
      visibility: "public",
      section: "exterior",
      amountMinor: 150000,
    };
    expect(
      buildQuantityNote({ item: fromPrice, quantity: 1, labels }),
    ).toBeUndefined();
    const fixedPriced: CatalogItem = {
      code: "X01",
      titleBg: "Flat",
      unit: "fixed",
      laborPriceKind: "priced",
      visibility: "public",
      section: "bathroom",
      amountMinor: 5000,
    };
    expect(
      buildQuantityNote({ item: fixedPriced, quantity: 1, labels }),
    ).toBeUndefined();
  });
});

describe("catalog — buildQuantityNote decimal comma", () => {
  // spec: C8-11
  it("formats quantity multipliers with the Bulgarian decimal comma", () => {
    const item: CatalogItem = {
      code: "T01",
      titleBg: "Tile",
      unit: "m2",
      laborPriceKind: "priced",
      visibility: "public",
      section: "tile",
      amountMinor: 3200,
    };
    const note = buildQuantityNote({
      item,
      quantity: 2.5,
      labels,
      lineTotalMinor: 8000,
    });
    expect(note).toContain("2,5 m²");
    expect(note).not.toContain("2.5");
  });
});

describe("catalog — templates", () => {
  // spec: C11-2
  it("fillCountTemplate substitutes count placeholders", () => {
    expect(fillCountTemplate("Steps ({count})", 3)).toBe("Steps (3)");
  });
});

describe("catalog — fixed row amounts", () => {
  // spec: C8-2
  it("materializeLine prefixes fixed priced rows with от", () => {
    const index = calculatorCatalogIndex();
    const item = index["X01"];
    if (item === undefined) {
      throw new Error("missing X01");
    }
    const line = materializeLine({
      item,
      option: { id: "pickTiles", kind: "choice", catalogCode: "X01" },
      answers: { selected: {}, quantities: {}, measures: {} },
      index,
      labels,
    });
    if (item.amountMinor === undefined) {
      throw new Error("missing amountMinor");
    }
    expect(line?.amount).toBe(fromPrefixed(item.amountMinor));
    expect(line?.note).toBeUndefined();
  });
});
