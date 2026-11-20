/**
 * @file rows-in rows-out tests for pure calculator estimateFlow.
 * @see ../../../ARCHITECTURE.md
 */

import { describe, expect, it } from "vitest";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import {
  areaMeasureExclusiveStep,
  autoBandChoiceStep,
  catalogFromItems,
  contractDemoCatalog as demoCatalog,
  contractEstimateLabels as labels,
  demolitionInspectionEscapeStep,
  demolitionWallsQuantityStep,
  flowAnswers,
  giftIncludedPerksStep,
  latePricedChoiceStep,
  makeFlow,
  quotationInspectionStatusStep,
  routesToFinalExclusiveStep,
  skipToFinalEscapeFirstStep,
  tileChoiceFromAreaStep,
  tilePremiumBandAndFormatSteps,
  tilePremiumP11CatalogItems,
} from "./fixtures";

describe("estimateFlow", () => {
  it("sums priced quantity lines and formats total with from prefix", () => {
    const flow = makeFlow([demolitionWallsQuantityStep()]);
    const answers = flowAnswers({
      selected: { demolitionItems: ["demolishWalls"] },
      quantities: { demolishWalls: 10 },
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(8500);
    expect(result.totalLabelBg?.startsWith(labels.catalog.prefixFrom)).toBe(
      true,
    );
    expect(result.totalLabelBg).toContain("€");
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]?.group).toBe("included");
    expect(result.lines[0]?.badge).toBeUndefined();
  });

  it("includes from_price fixed rows in the total at the from amount", () => {
    const flow = makeFlow([autoBandChoiceStep("mid", "B06", "Mid band")]);
    const answers = flowAnswers({ selected: { bandChoice: ["mid"] } });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(150_000);
    expect(result.lines[0]?.priceLabelBg).toContain("от ");
    expect(result.lines[0]?.priceLabelBg).toContain("(труд)");
  });

  it("excludes quotation and inspection catalog kinds from the total", () => {
    const flow = makeFlow([quotationInspectionStatusStep()]);
    const answers = flowAnswers({ selected: { g: ["quote", "inspect"] } });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(0);
    expect(result.totalLabelBg).toBeUndefined();
    expect(result.afterVisitCount).toBe(2);
    expect(result.lines.map((line) => line.badge)).toEqual([
      "quotation",
      "inspection",
    ]);
  });

  it("shows included and gift lines without contributing to the total", () => {
    const flow = makeFlow([giftIncludedPerksStep()]);
    const answers = flowAnswers({ selected: { g: ["gift", "incl"] } });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(0);
    expect(result.lines.map((line) => line.badge)).toEqual([
      "gift",
      "included",
    ]);
    expect(result.lines.every((line) => line.group === "included")).toBe(true);
  });

  it("adds an inspection line when add_inspection_line escape is triggered", () => {
    const flow = makeFlow([demolitionInspectionEscapeStep()]);
    const answers = flowAnswers({ escapes: ["demolitionUnknown"] });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]?.badge).toBe("inspection");
    expect(result.lines[0]?.labelBg).toBe("Needs visit");
    expect(result.totalMinor).toBe(0);
  });

  it("stops after routesToFinal so later priced options are omitted", () => {
    const flow = makeFlow([
      routesToFinalExclusiveStep(),
      latePricedChoiceStep("late"),
    ]);
    const answers = flowAnswers({
      selected: { g1: ["jump"], g2: ["lateOpt"] },
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(0);
    expect(result.totalMinor).toBe(0);
  });

  it("stops after skip_to_final escape on a step", () => {
    const flow = makeFlow([
      skipToFinalEscapeFirstStep(),
      latePricedChoiceStep("s2"),
    ]);
    const answers = flowAnswers({
      selected: { g2: ["lateOpt"] },
      escapes: ["skip"],
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(0);
  });

  it("multiplies priced choices by a named measure via quantityFrom", () => {
    const flow = makeFlow([
      areaMeasureExclusiveStep(),
      tileChoiceFromAreaStep(),
    ]);
    const answers = flowAnswers({
      selected: { tileGroup: ["tile"] },
      quantities: { areaField: 12 },
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(1800 * 12);
    expect(result.lines[0]?.priceLabelBg).toBe("216 €");
    expect(result.lines[0]?.noteBg).toBe("12 m² × 18 € / m²");
  });

  it("adds R05 inspection line when debris prompt is yes", () => {
    const flow = makeFlow([
      demolitionWallsQuantityStep({
        id: "debris",
        titleBg: "Debris",
        bodyBg: "Body",
        yesBg: "Yes",
        noBg: "No",
        showWhen: "anyPositiveQuantity",
        watch: ["demolishWalls"],
        yesAddsLineOf: "R05",
      }),
    ]);
    const answers = flowAnswers({
      selected: { demolitionItems: ["demolishWalls"] },
      quantities: { demolishWalls: 3 },
      prompts: { debris: "yes" },
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    const debris = result.lines.find((line) => line.id === "prompt-debris");
    expect(debris?.badge).toBe("inspection");
    expect(result.afterVisitCount).toBeGreaterThanOrEqual(1);
  });

  it("adds tile premium from baseCatalogCode and band measureValue (P11)", () => {
    const flow = makeFlow(tilePremiumBandAndFormatSteps());
    const answers = flowAnswers({
      selected: { bandChoice: ["small"], tileFormat: ["format60"] },
    });
    const fullCatalog = catalogFromItems(tilePremiumP11CatalogItems);
    const result = estimateFlow(flow, fullCatalog, labels, answers);
    const premium = result.lines.find((line) => line.id === "format60");
    expect(premium?.amountMinor).toBe(4500);
    expect(result.totalMinor).toBe(125_000 + 4500);
  });

  it("sets area measure from choice measureValue without quantity field", () => {
    const flow = makeFlow([
      autoBandChoiceStep("small", "B06", "Small", {
        measureId: "area",
        measureValue: 15,
      }),
      tileChoiceFromAreaStep(),
    ]);
    const answers = flowAnswers({
      selected: { bandChoice: ["small"], tileGroup: ["tile"] },
    });
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    const tileLine = result.lines.find((line) => line.id === "tile");
    expect(tileLine?.amountMinor).toBe(1800 * 15);
    expect(tileLine?.priceLabelBg).toBe("270 €");
    expect(tileLine?.noteBg).toBe("15 m² × 18 € / m²");
  });
});
