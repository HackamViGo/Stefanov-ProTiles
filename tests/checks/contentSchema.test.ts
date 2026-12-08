/**
 * @file content-schema gate behavior.
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { parseBranchDocument } from "@/contracts/calculator/branchSchema";
import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import type { BranchDocument } from "@/contracts/calculator/types";
import {
  catalogItemSchema,
  parsePricingCatalog,
} from "@/contracts/pricing/catalogSchema";
import {
  assertBranchOptionsAgainstCatalog,
  assertPublicSectionsLabeled,
} from "../../scripts/checks/content-schema";

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

function readCommittedJson(rel: string): unknown {
  return JSON.parse(readFileSync(join(root, rel), "utf8")) as unknown;
}

function gateCatalogIndex(): ReturnType<typeof buildCatalogIndex> {
  const catalog = parsePricingCatalog(
    readCommittedJson("content/site/list-of-prices.json"),
  );
  return buildCatalogIndex(catalog);
}

function catalogGateBranch(
  options: BranchDocument["steps"][number]["groups"][number]["options"],
): BranchDocument {
  return {
    id: "bathroom",
    titleBg: "Branch",
    backLabelBg: "Back",
    nextLabelBg: "Next",
    chooseToContinueBg: "Choose",
    offerJumpLabelBg: "Jump",
    stepProgressAnnounceBg: "{current}",
    quantityErrorBg: "Qty",
    offerBarJumpLabelBg: "Bar",
    offerBarEmptyTotalBg: "Empty",
    noCountingTotalBg: "Inspection",
    offerMoreLinesSuffixBg: "+more",
    finalLayout: {
      readyBadgeBg: "Ready",
      includedToggleBg: "Included",
      afterToggleBg: "After",
    },
    finalBg: {
      titleBg: "Title",
      inquiryCtaBg: "CTA",
      offerTitleBg: "Offer",
      emptyOfferBg: "Empty",
      includedGroupBg: "Inc",
      afterVisitGroupBg: "After",
      totalLabelBg: "Total",
      disclaimerBg: "Disc",
      restartBg: "Restart",
      eyebrowBg: "Eye",
    },
    steps: [
      {
        id: "only",
        questionBg: "Q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "exclusive",
            min: 0,
            max: 1000,
            step: 1,
            options,
          },
        ],
      },
    ],
  };
}

describe("content-schema — runner", () => {
  // spec: P5-1
  it("validates committed price-list, catalog and calculator content JSON", () => {
    const output = execSync("pnpm exec tsx scripts/checks/content-schema.ts", {
      cwd: root,
      encoding: "utf8",
    });
    expect(output.trim()).toBe("content-schema: ok");
  });
});

describe("content-schema — catalog pricing", () => {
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

describe("content-schema — branch catalog codes", () => {
  // spec: C11-7
  it("rejects branch options that break catalog code rules", () => {
    const index = gateCatalogIndex();
    const unknownCode = catalogGateBranch([
      { id: "bad", kind: "choice", catalogCode: "NO_SUCH_CODE" },
    ]);
    expect(() => {
      assertBranchOptionsAgainstCatalog("test.json", unknownCode, index);
    }).toThrow(/missing or non-public catalog code NO_SUCH_CODE/u);

    const internalCatalog = parsePricingCatalog({
      tariffVersion: "t",
      vatStatus: "v",
      effectiveFrom: "2026-01-01",
      items: [
        {
          code: "INT01",
          titleBg: "Internal",
          unit: "fixed",
          laborPriceKind: "priced",
          visibility: "internal",
          section: "tile",
          amountMinor: 100,
        },
      ],
    });
    const internalIndex = buildCatalogIndex(internalCatalog);
    const nonPublic = catalogGateBranch([
      { id: "bad", kind: "choice", catalogCode: "INT01" },
    ]);
    expect(() => {
      assertBranchOptionsAgainstCatalog("test.json", nonPublic, internalIndex);
    }).toThrow(/missing or non-public catalog code INT01/u);

    const noCode = catalogGateBranch([
      { id: "walls", kind: "quantity", unit: "m2" },
    ]);
    expect(() => {
      assertBranchOptionsAgainstCatalog("test.json", noCode, index);
    }).toThrow(/neither a catalogCode nor a measureId/u);
  });

  // spec: C4.1-4
  it("accepts a measure-only quantity option without a catalog code", () => {
    const measureOnly = catalogGateBranch([
      { id: "treads", kind: "quantity", unit: "item", measureId: "treadCount" },
    ]);
    expect(() => {
      assertBranchOptionsAgainstCatalog(
        "test.json",
        measureOnly,
        gateCatalogIndex(),
      );
    }).not.toThrow();
  });
});

describe("content-schema — exterior paths", () => {
  // spec: C5-2
  it("rejects an exterior path token outside tiles, raised and stone", () => {
    const raw = readCommittedJson("content/calculator/bathroom.json") as Record<
      string,
      unknown
    >;
    const steps = raw["steps"] as unknown[];
    raw["steps"] = [
      {
        ...(steps[0] as object),
        path: "invalid",
      },
    ];
    expect(() => parseBranchDocument(raw)).toThrow();
  });
});
