/**
 * @file Meaningful coverage for calculator contracts below the Phase 7 floor.
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { joinCalculatorChannelSummary } from "@/contracts/calculator/calculatorChannelSummary";
import {
  buildQuantityNote,
  materializeCatalogLine,
  resolveMultiplier,
} from "@/contracts/calculator/estimateFlowMaterialize";
import { skipAfterStepIndex } from "@/contracts/calculator/estimateFlowRouting";
import { appendStairShapeSurchargeLines } from "@/contracts/calculator/estimateFlowStairsSurcharge";
import {
  materializePremiumCatalogLine,
  premiumPerM2Minor,
  resolveStandardTileRateMinor,
} from "@/contracts/calculator/estimateFlowTilePremium";
import {
  prunePromptAnswers,
  promptTriggeredByQuantities,
} from "@/contracts/calculator/flowPrompt";
import {
  quantityHasPositiveValue,
  shouldUnmarkQuantityOnBlur,
} from "@/contracts/calculator/quantityBlur";
import {
  catalogFromItems,
  contractEstimateLabels as labels,
  makeFlow,
} from "./fixtures";

describe("calculator enforcement coverage", () => {
  it("joins non-empty messenger summary lines", () => {
    expect(joinCalculatorChannelSummary(["line a", "  ", "", "line b"])).toBe(
      "line a\nline b",
    );
  });

  it("parses quantity blur edge cases", () => {
    expect(quantityHasPositiveValue("3.5")).toBe(true);
    expect(shouldUnmarkQuantityOnBlur("NaN")).toBe(true);
  });

  it("ignores steps without a matching skip escape", () => {
    const flow = makeFlow([
      {
        id: "s0",
        questionBg: "q",
        advance: "auto",
        requiredGroups: [],
        groups: [],
        escape: {
          id: "other",
          labelBg: "Other",
          lineLabelBg: "Other line",
          effect: "add_inspection_line",
        },
      },
      {
        id: "s1",
        questionBg: "q2",
        advance: "auto",
        requiredGroups: [],
        groups: [],
        escape: {
          id: "skip",
          labelBg: "Skip",
          lineLabelBg: "Skip line",
          effect: "skip_to_final",
        },
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(skipAfterStepIndex(flow, answers)).toBeUndefined();
    expect(
      skipAfterStepIndex(flow, {
        ...answers,
        escapes: ["skip"],
      }),
    ).toBe(1);
  });

  it("returns skip-to-final step index when escape fired", () => {
    const flow = makeFlow([
      {
        id: "s0",
        questionBg: "q",
        advance: "auto",
        requiredGroups: [],
        groups: [],
        escape: {
          id: "skip",
          labelBg: "Skip",
          lineLabelBg: "Skip line",
          effect: "skip_to_final",
        },
      },
      {
        id: "s1",
        questionBg: "q2",
        advance: "auto",
        requiredGroups: [],
        groups: [],
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
      escapes: ["skip"],
      prompts: {},
    };
    expect(skipAfterStepIndex(flow, answers)).toBe(0);
  });

  it("prunes prompt answers when watched quantities are zero", () => {
    const flow = makeFlow([
      {
        id: "qty",
        questionBg: "q",
        advance: "auto",
        requiredGroups: [],
        groups: [],
        prompt: {
          id: "debris",
          titleBg: "debris title",
          bodyBg: "debris body",
          yesBg: "yes",
          noBg: "no",
          showWhen: "anyPositiveQuantity",
          watch: ["areaQty"],
          yesAddsLineOf: "debris",
        },
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: { areaQty: 0 },
      escapes: [],
      prompts: { debris: "yes" },
    };
    const pruned = prunePromptAnswers(flow, answers);
    expect(pruned.prompts).toEqual({});
    const debrisPrompt = flow.steps[0]?.prompt;
    expect(debrisPrompt).toBeDefined();
    if (debrisPrompt !== undefined) {
      expect(
        promptTriggeredByQuantities(debrisPrompt, {
          ...answers,
          quantities: { areaQty: 2 },
        }),
      ).toBe(true);
    }
  });

  it("materializes catalog rows and resolves multipliers", () => {
    const catalog = catalogFromItems([
      {
        code: "D01",
        titleBg: "Demolition",
        unit: "m2",
        laborPriceKind: "priced",
        amountMinor: 1000,
      },
      {
        code: "Q01",
        titleBg: "Quote",
        unit: "fixed",
        laborPriceKind: "quotation_required",
        laborPriceCatalogBg: "custom quote",
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: { wallArea: 4 },
      escapes: [],
      prompts: {},
    };
    const demolition = catalog.itemsByCode["D01"];
    const quoteItem = catalog.itemsByCode["Q01"];
    expect(demolition).toBeDefined();
    expect(quoteItem).toBeDefined();
    if (demolition === undefined || quoteItem === undefined) {
      throw new Error("fixture catalog rows missing");
    }
    const multiplier = resolveMultiplier(
      {
        id: "wallArea",
        kind: "quantity",
        catalogCode: "D01",
        titleBg: "walls",
      },
      demolition,
      answers,
      { catalog, measures: {} },
    );
    expect(multiplier).toBe(4);
    const line = materializeCatalogLine(
      { id: "wallArea", labelBg: "walls" },
      demolition,
      labels,
      4,
    );
    expect(line.amountMinor).toBe(4000);
    expect(line.line.priceLabelBg).toBe("40 €");
    expect(line.line.priceLabelBg).not.toContain("m²");
    const quote = materializeCatalogLine(
      { id: "q", labelBg: "quote" },
      quoteItem,
      labels,
      1,
    );
    expect(quote.line.badge).toBe("quotation");
    expect(
      buildQuantityNote("m2", 2, labels.units.m2, {
        labels,
        unitPriceMinor: 1000,
      }),
    ).toBe("2 m² × 10 € / m²");
    expect(buildQuantityNote("m2", 2, labels.units.m2)).toBe("2 m²");
  });

  it("appends stair shape surcharge after tread total", () => {
    const catalog = catalogFromItems([]);
    catalog.stairs = {
      minimumBillableMetersPerTread: 1,
      shapeSurchargePercent: { straight: 0, curved: 20, spiral: 40 },
    };
    const flow = makeFlow([
      {
        id: "shape",
        questionBg: "shape",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "shape",
            mode: "exclusive",
            options: [{ id: "curved", kind: "choice", titleBg: "Curved" }],
          },
        ],
      },
    ]);
    const lines = [
      {
        id: "tile",
        labelBg: "tread",
        group: "included" as const,
        priceLabelBg: "€",
        amountMinor: 10_000,
        stepIndex: 0,
      },
    ];
    appendStairShapeSurchargeLines({
      lines,
      flow,
      answers: {
        selected: { shape: ["curved"] },
        quantities: {},
        escapes: [],
        prompts: {},
      },
      catalog,
      labels,
    });
    expect(lines).toHaveLength(2);
    expect(lines[1]?.amountMinor).toBe(2000);
  });

  it("covers tile premium fallbacks and inspection-only lines", () => {
    expect(
      resolveStandardTileRateMinor(
        catalogFromItems([
          {
            code: "T02",
            titleBg: "t2",
            unit: "m2",
            laborPriceKind: "priced",
            amountMinor: 3100,
          },
        ]),
      ),
    ).toBe(3200);
    expect(resolveStandardTileRateMinor(catalogFromItems([]))).toBe(3200);
    const catalog = catalogFromItems([
      {
        code: "T01",
        titleBg: "std",
        unit: "fixed",
        laborPriceKind: "priced",
        amountMinor: 3000,
      },
      {
        code: "T03",
        titleBg: "large",
        unit: "m2",
        laborPriceKind: "priced",
        amountMinor: 3000,
      },
    ]);
    expect(premiumPerM2Minor(catalog, "T03", "T01")).toBeNull();
    const inspectionOnly = materializePremiumCatalogLine({
      option: {
        id: "fmt",
        kind: "choice",
        catalogCode: "T03",
        baseCatalogCode: "T01",
        titleBg: "format",
      },
      catalog: catalogFromItems([
        {
          code: "T01",
          titleBg: "std",
          unit: "m2",
          laborPriceKind: "priced",
          amountMinor: 3000,
        },
        {
          code: "T03",
          titleBg: "large",
          unit: "m2",
          laborPriceKind: "priced",
          amountMinor: 3600,
        },
      ]),
      labels,
      measures: {},
      stepIndex: 0,
    });
    expect(inspectionOnly?.badge).toBe("inspection");
    expect(
      materializePremiumCatalogLine({
        option: { id: "x", kind: "choice", titleBg: "x" },
        catalog: catalogFromItems([]),
        labels,
        measures: {},
        stepIndex: 0,
      }),
    ).toBeNull();
  });

  it("materializes tile premium lines from catalog deltas", () => {
    const catalog = catalogFromItems([
      {
        code: "T01",
        titleBg: "std",
        unit: "m2",
        laborPriceKind: "priced",
        amountMinor: 3000,
      },
      {
        code: "T03",
        titleBg: "large",
        unit: "m2",
        laborPriceKind: "priced",
        amountMinor: 3500,
      },
    ]);
    expect(resolveStandardTileRateMinor(catalog)).toBe(3000);
    expect(premiumPerM2Minor(catalog, "T03", "T01")).toBe(500);
    const premium = materializePremiumCatalogLine({
      option: {
        id: "fmt",
        kind: "choice",
        catalogCode: "T03",
        baseCatalogCode: "T01",
        titleBg: "format",
        quantityFrom: "bandArea",
      },
      catalog,
      labels,
      measures: { bandArea: 10 },
      stepIndex: 1,
    });
    expect(premium?.amountMinor).toBe(5000);
    expect(premium?.priceLabelBg).toBe("50 €");
    expect(premium?.priceLabelBg).not.toContain("m²");
    expect(premium?.noteBg).toBe("10 m² × 5 € / m²");
  });
});
