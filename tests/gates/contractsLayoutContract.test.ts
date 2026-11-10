/**
 * @file layout gate: contracts use slug folders; no root marketingPages.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const CONTRACTS = join("src", "contracts");

describe("contracts layout contract", () => {
  it("has no flat marketingPages module at contracts root", () => {
    expect(existsSync(join(CONTRACTS, "marketingPages.ts"))).toBe(false);
  });

  it("keeps slug-split page modules under slug directories", () => {
    expect(existsSync(join(CONTRACTS, "services", "servicesPage.ts"))).toBe(
      true,
    );
    expect(existsSync(join(CONTRACTS, "price-list", "priceListPage.ts"))).toBe(
      true,
    );
    expect(existsSync(join(CONTRACTS, "contacts", "inquiryFormLabels.ts"))).toBe(
      true,
    );
    expect(
      existsSync(join(CONTRACTS, "calculator", "calculatorHandoff.ts")),
    ).toBe(true);
    expect(existsSync(join(CONTRACTS, "inquiry"))).toBe(false);
  });
});
