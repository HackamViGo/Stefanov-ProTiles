/**
 * @file badge resolver tests.
 */

import { describe, expect, it } from "vitest";

import type { CatalogItem } from "@/contracts/pricing/catalogSchema";
import { resolveBadge } from "@/contracts/pricing/resolveBadge";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";

function badgeItem(kind: CatalogItem["laborPriceKind"]): CatalogItem {
  return {
    code: "X01",
    titleBg: "Row",
    unit: "fixed",
    visibility: "public",
    section: "bathroom",
    laborPriceKind: kind,
  } as CatalogItem;
}

describe("resolveBadge", () => {
  // spec: C8-5
  it("maps each badge kind to the calculator badge copy", () => {
    expect(resolveBadge(badgeItem("included_in_package"), labels)).toEqual({
      variant: "included",
      label: "включено в пакета",
    });
    expect(resolveBadge(badgeItem("complimentary_labor"), labels)).toEqual({
      variant: "gift",
      label: "подарък (труд)",
    });
    expect(resolveBadge(badgeItem("inspection_required"), labels)).toEqual({
      variant: "inspection",
      label: "след оглед",
    });
    expect(resolveBadge(badgeItem("quotation_required"), labels)).toEqual({
      variant: "quotation",
      label: "след оглед / оферта",
    });
    expect(resolveBadge(badgeItem("priced"), labels)).toBeNull();
    expect(resolveBadge(badgeItem("from_price"), labels)).toBeNull();
  });
});
