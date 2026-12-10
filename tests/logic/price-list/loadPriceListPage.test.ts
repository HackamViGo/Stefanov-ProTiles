/**
 * @file price list page loader tests.
 */

import { describe, expect, it, vi } from "vitest";

import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { loadPriceListPage } from "@/logic/price-list/loadPriceListPage";

vi.mock("@/logic/pricing/loadPricingCatalog");

describe("loadPriceListPage", () => {
  // spec: P1-1
  it("reads the catalog only through loadPricingCatalog", () => {
    vi.mocked(loadPricingCatalog).mockReturnValue({
      tariffVersion: "mock",
      vatStatus: "included",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "MOCK",
          titleBg: "Mock catalog row",
          unit: "fixed",
          laborPriceKind: "priced",
          visibility: "public",
          section: "bathroom",
          amountMinor: 10000,
        },
      ],
    });
    const page = loadPriceListPage();
    expect(loadPricingCatalog).toHaveBeenCalled();
    const titles = page.sections.flatMap((section) =>
      section.rows.map((row) => row.titleBg),
    );
    expect(titles).toEqual(["Mock catalog row"]);
  });
});
