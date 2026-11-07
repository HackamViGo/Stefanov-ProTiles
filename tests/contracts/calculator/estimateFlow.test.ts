/**
 * @file rows-in rows-out tests for pure calculator estimateFlow.
 * @see ../../../UI-LOGIC-DATA.md
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import {
  contractDemoCatalog as demoCatalog,
  contractEstimateLabels as labels,
  demolitionWallsQuantityStep,
  makeFlow,
  tileChoiceFromAreaStep,
} from "./fixtures";

describe("estimateFlow", () => {
  it("sums priced quantity lines and formats total with from prefix", () => {
    const flow = makeFlow([demolitionWallsQuantityStep()]);
    const answers: FlowAnswers = {
      selected: { demolitionItems: ["demolishWalls"] },
      quantities: { demolishWalls: 10 },
      escapes: [],
      prompts: {},
    };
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
    const flow = makeFlow([
      {
        id: "band",
        questionBg: "q",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "bandChoice",
            mode: "exclusive",
            options: [
              {
                id: "mid",
                kind: "choice",
                catalogCode: "B06",
                titleBg: "Mid band",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { bandChoice: ["mid"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(150_000);
    expect(result.lines[0]?.priceLabelBg).toContain("от ");
    expect(result.lines[0]?.priceLabelBg).toContain("(труд)");
  });

  it("excludes quotation and inspection catalog kinds from the total", () => {
    const flow = makeFlow([
      {
        id: "status",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "multiple",
            options: [
              {
                id: "quote",
                kind: "toggle",
                catalogCode: "B07",
                titleBg: "Quote",
              },
              {
                id: "inspect",
                kind: "toggle",
                catalogCode: "R05",
                titleBg: "Inspect",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g: ["quote", "inspect"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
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
    const flow = makeFlow([
      {
        id: "perks",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "multiple",
            options: [
              {
                id: "gift",
                kind: "toggle",
                catalogCode: "GIFT",
                titleBg: "Gift",
              },
              {
                id: "incl",
                kind: "toggle",
                catalogCode: "INCL",
                titleBg: "Incl",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g: ["gift", "incl"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(0);
    expect(result.lines.map((line) => line.badge)).toEqual(["gift", "included"]);
    expect(result.lines.every((line) => line.group === "included")).toBe(true);
  });

  it("adds an inspection line when add_inspection_line escape is triggered", () => {
    const flow = makeFlow([
      {
        id: "demolition",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "multiple",
            options: [
              {
                id: "demolishWalls",
                kind: "quantity",
                catalogCode: "R01",
                unit: "m2",
                titleBg: "Walls",
              },
            ],
          },
        ],
        escape: {
          id: "demolitionUnknown",
          labelBg: "Unknown",
          lineLabelBg: "Needs visit",
          effect: "add_inspection_line",
        },
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
      escapes: ["demolitionUnknown"],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]?.badge).toBe("inspection");
    expect(result.lines[0]?.labelBg).toBe("Needs visit");
    expect(result.totalMinor).toBe(0);
  });

  it("stops after routesToFinal so later priced options are omitted", () => {
    const flow = makeFlow([
      {
        id: "early",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g1",
            mode: "exclusive",
            options: [
              {
                id: "jump",
                kind: "choice",
                titleBg: "Jump",
                routesToFinal: true,
              },
            ],
          },
        ],
      },
      {
        id: "late",
        questionBg: "q2",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g2",
            mode: "exclusive",
            options: [
              {
                id: "lateOpt",
                kind: "choice",
                catalogCode: "LATE",
                titleBg: "Late",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g1: ["jump"], g2: ["lateOpt"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(0);
    expect(result.totalMinor).toBe(0);
  });

  it("stops after skip_to_final escape on a step", () => {
    const flow = makeFlow([
      {
        id: "s1",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g1",
            mode: "exclusive",
            options: [
              {
                id: "only",
                kind: "choice",
                titleBg: "Only",
              },
            ],
          },
        ],
        escape: {
          id: "skip",
          labelBg: "Skip",
          lineLabelBg: "Skipped",
          effect: "skip_to_final",
        },
      },
      {
        id: "s2",
        questionBg: "q2",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g2",
            mode: "exclusive",
            options: [
              {
                id: "lateOpt",
                kind: "choice",
                catalogCode: "LATE",
                titleBg: "Late",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g2: ["lateOpt"] },
      quantities: {},
      escapes: ["skip"],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.lines).toHaveLength(0);
  });

  it("multiplies priced choices by a named measure via quantityFrom", () => {
    const flow = makeFlow([
      {
        id: "area",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "measureGroup",
            mode: "exclusive",
            options: [
              {
                id: "areaField",
                kind: "quantity",
                measureId: "area",
                titleBg: "Area",
              },
            ],
          },
        ],
      },
      tileChoiceFromAreaStep(),
    ]);
    const answers: FlowAnswers = {
      selected: { tileGroup: ["tile"] },
      quantities: { areaField: 12 },
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    expect(result.totalMinor).toBe(1800 * 12);
    expect(result.lines[0]?.noteBg).toContain("12");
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
    const answers: FlowAnswers = {
      selected: { demolitionItems: ["demolishWalls"] },
      quantities: { demolishWalls: 3 },
      escapes: [],
      prompts: { debris: "yes" },
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    const debris = result.lines.find((line) => line.id === "prompt-debris");
    expect(debris?.badge).toBe("inspection");
    expect(result.afterVisitCount).toBeGreaterThanOrEqual(1);
  });

  it("sets area measure from choice measureValue without quantity field", () => {
    const flow = makeFlow([
      {
        id: "band",
        questionBg: "q",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "bandChoice",
            mode: "exclusive",
            options: [
              {
                id: "small",
                kind: "choice",
                catalogCode: "B06",
                titleBg: "Small",
                measureId: "area",
                measureValue: 15,
              },
            ],
          },
        ],
      },
      tileChoiceFromAreaStep(),
    ]);
    const answers: FlowAnswers = {
      selected: { bandChoice: ["small"], tileGroup: ["tile"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
    const tileLine = result.lines.find((line) => line.id === "tile");
    expect(tileLine?.amountMinor).toBe(1800 * 15);
    expect(tileLine?.noteBg).toContain("15");
  });
});
