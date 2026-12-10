/**
 * @file live catalog row mapping on the price list page.
 */

import { describe, expect, it } from "vitest";

import { buildPriceLabel } from "@/contracts/pricing/buildPriceLabel";
import { loadPriceListPage } from "@/logic/price-list/loadPriceListPage";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";

const LATIN_M2 = "m\u00B2";
const CYRILLIC_M_SQUARED = "\u043C\u00B2";

describe("loadPriceListPage row mapping", () => {
  // spec: P3-6
  it("uses Cyrillic м² in row names and unit prices, never Latin m²", () => {
    const catalog = loadPricingCatalog();
    const labels = loadPricingDisplayLabels();
    const m2PricedItem = catalog.items.find(
      (item) =>
        item.visibility === "public" &&
        item.laborPriceKind === "priced" &&
        item.unit === "m2",
    );
    expect(m2PricedItem).toBeDefined();
    if (m2PricedItem === undefined) {
      return;
    }

    const expectedLabel = buildPriceLabel(m2PricedItem, labels);
    expect(expectedLabel.mode).toBe("amount");
    if (expectedLabel.mode !== "amount") {
      return;
    }
    expect(expectedLabel.text.endsWith(` / ${CYRILLIC_M_SQUARED}`)).toBe(true);
    expect(expectedLabel.text).not.toContain(LATIN_M2);

    const page = loadPriceListPage();
    const mappedRow = page.sections
      .flatMap((section) => section.rows)
      .find((row) => row.titleBg === m2PricedItem.titleBg);
    expect(mappedRow?.price).toEqual(expectedLabel);

    const texts = page.sections.flatMap((section) =>
      section.rows.flatMap((row) => {
        const { price } = row;
        const priceText =
          price.mode === "amount" || price.mode === "catalogLabel"
            ? price.text
            : "";
        return [row.titleBg, priceText];
      }),
    );
    const joined = texts.join("\n");
    expect(joined).toContain(CYRILLIC_M_SQUARED);
    expect(joined).not.toContain(LATIN_M2);
  });

  // spec: P2-2
  it("maps a real catalog row to name, unit price and unit", () => {
    const page = loadPriceListPage();
    const row = page.sections
      .flatMap((section) => section.rows)
      .find((entry) => entry.titleBg.includes("Фаянс по стени"));
    expect(row).toEqual({
      titleBg: "Фаянс по стени, стандартен формат до 60 см",
      price: { mode: "amount", text: "32 € / м²" },
    });
  });
});
