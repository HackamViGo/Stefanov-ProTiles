/**
 * @file content-schema gate behavior.
 */

import { execSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  catalogItemSchema,
  parsePricingCatalog,
} from "@/contracts/pricing/catalogSchema";
import { assertPublicSectionsLabeled } from "../../scripts/checks/content-schema";

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

describe("content-schema", () => {
  // spec: P5-1
  it("validates committed price-list and catalog content JSON", () => {
    const output = execSync("pnpm exec tsx scripts/checks/content-schema.ts", {
      cwd: root,
      encoding: "utf8",
    });
    expect(output.trim()).toBe("content-schema: ok");
  });

  // spec: C8-12
  it("rejects a priced row without amountMinor", () => {
    expect(() =>
      catalogItemSchema.parse({
        code: "T",
        titleBg: "Bad",
        unit: "m2",
        laborPriceKind: "priced",
        visibility: "public",
        section: "tile",
      }),
    ).toThrow();
    expect(() =>
      parsePricingCatalog({
        tariffVersion: "t",
        vatStatus: "v",
        effectiveFrom: "2026-01-01",
        items: [
          {
            code: "T",
            titleBg: "Bad",
            unit: "m2",
            laborPriceKind: "priced",
            visibility: "public",
            section: "tile",
          },
        ],
      }),
    ).toThrow();
  });

  // spec: P4-1
  it("rejects a public row whose section has no page label", () => {
    const catalog = parsePricingCatalog({
      tariffVersion: "t",
      vatStatus: "v",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "X",
          titleBg: "Row",
          unit: "fixed",
          laborPriceKind: "priced",
          visibility: "public",
          section: "unlabeled",
          amountMinor: 100,
        },
      ],
    });
    expect(() => {
      assertPublicSectionsLabeled(catalog, {});
    }).toThrow(/section "unlabeled"/u);
  });
});
