/**
 * @file live catalog row mapping on the price list page.
 */

import { describe, expect, it } from "vitest";

import { loadPriceListPage } from "@/logic/price-list/loadPriceListPage";

describe("loadPriceListPage row mapping", () => {
  // spec: P2-2
  it("maps a real catalog row to name, unit price and unit", () => {
    const page = loadPriceListPage();
    const row = page.sections
      .flatMap((section) => section.rows)
      .find((entry) => entry.titleBg.includes("Фаянс по стени"));
    expect(row).toEqual({
      titleBg: "Фаянс по стени, стандартен формат до 60 см",
      price: { mode: "amount", text: "32 € / m²" },
    });
  });
});
