/**
 * @file layout gate: shared pricing catalog lives under logic/shared/.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Pricing catalog stack (calculator + price-list) — target `src/logic/shared/`. */
const CATALOG_FILES = [
  "loadPricingCatalog.ts",
  "loadPricingDisplayLabels.ts",
  "pricingTypes.ts",
  "formatCatalogLaborPrice.ts",
  "listPublicCatalogBySection.ts",
  "parsePricingDisplayLabels.ts",
  "parsePricingOfferBadges.ts",
  "pricingDisplayLabels.ts",
] as const;

const LOGIC_SHARED = join("src", "logic", "shared");
const LEGACY_PRICING = join("src", "site", "pricing");

describe("logic layout contract", () => {
  it("keeps pricing catalog modules under logic/shared", () => {
    for (const fileName of CATALOG_FILES) {
      expect(
        existsSync(join(LOGIC_SHARED, fileName)),
        `expected src/logic/shared/${fileName}`,
      ).toBe(true);
      expect(
        existsSync(join(LEGACY_PRICING, fileName)),
        `forbid src/site/pricing/${fileName}`,
      ).toBe(false);
    }
  });
});
