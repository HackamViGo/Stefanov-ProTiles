/**
 * @file price list section grouping tests.
 */

import { describe, expect, it } from "vitest";

import { buildPriceLabel } from "@/contracts/pricing/buildPriceLabel";
import { parsePricingCatalog } from "@/contracts/pricing/catalogSchema";
import { buildPriceListSections } from "@/logic/price-list/buildPriceListSections";
import {
  priceListPageCopyFixture,
  pricingDisplayLabelsFixture as labels,
} from "../../helpers/pricingFixtures";

describe("buildPriceListSections visibility", () => {
  // spec: P1-2
  it("omits non-public rows from every section", () => {
    const catalog = parsePricingCatalog({
      tariffVersion: "t",
      vatStatus: "v",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "A",
          titleBg: "Public",
          unit: "fixed",
          laborPriceKind: "inspection_required",
          visibility: "public",
          section: "bathroom",
        },
        {
          code: "B",
          titleBg: "Hidden",
          unit: "fixed",
          laborPriceKind: "inspection_required",
          visibility: "internal",
          section: "bathroom",
        },
      ],
    });
    const sections = buildPriceListSections(
      catalog,
      labels,
      priceListPageCopyFixture,
    );
    expect(sections).toHaveLength(1);
    expect(sections[0]?.rows.map((row) => row.titleBg)).toEqual(["Public"]);
  });
});

describe("buildPriceListSections order", () => {
  // spec: P2-1
  it("orders sections by first public appearance in the catalog", () => {
    const catalog = parsePricingCatalog({
      tariffVersion: "t",
      vatStatus: "v",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "1",
          titleBg: "T",
          unit: "m2",
          laborPriceKind: "priced",
          visibility: "public",
          section: "tile",
          amountMinor: 100,
        },
        {
          code: "2",
          titleBg: "B",
          unit: "fixed",
          laborPriceKind: "from_price",
          visibility: "public",
          section: "bathroom",
          amountMinor: 100,
        },
      ],
    });
    const sections = buildPriceListSections(
      catalog,
      labels,
      priceListPageCopyFixture,
    );
    expect(sections.map((s) => s.sectionId)).toEqual(["tile", "bathroom"]);
  });
});

describe("buildPriceListSections pricing helpers", () => {
  // spec: P3-5
  it("builds each row price only through shared pricing helpers", () => {
    const catalog = parsePricingCatalog({
      tariffVersion: "t",
      vatStatus: "v",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "T01",
          titleBg: "Tile",
          unit: "m2",
          laborPriceKind: "priced",
          visibility: "public",
          section: "tile",
          amountMinor: 3200,
        },
      ],
    });
    const sections = buildPriceListSections(
      catalog,
      labels,
      priceListPageCopyFixture,
    );
    const item = catalog.items[0];
    if (item === undefined) {
      throw new Error("expected a catalog row");
    }
    expect(sections[0]?.rows[0]?.price).toEqual(buildPriceLabel(item, labels));
  });
});
