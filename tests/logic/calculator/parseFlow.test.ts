/**
 * @file parseFlow validation tests (option-schema parser rules).
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import { buildCalculatorCatalog } from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";
import {
  catalogChoiceOption,
  demoCatalog,
  expectParseFlowRejects,
  fillerChoice,
  flowStep,
  manualFlowStep,
  measureQuantityOption,
  minimalFlowRaw,
  optionsGroup,
  quantityOption,
  toggleOption,
} from "./fixtures";

const liveCatalog = buildCalculatorCatalog(
  JSON.parse(
    readFileSync("content/site/list-of-prices.json", "utf8"),
  ) as PricingCatalog,
);

describe("parseFlow", () => {
  it("accepts a minimal valid bathroom flow", () => {
    const flow = parseFlow(minimalFlowRaw(), demoCatalog);
    expect(flow.id).toBe("bathroom");
    expect(flow.steps).toHaveLength(1);
  });

  it("parses includedInPackage on choice options", () => {
    const raw = minimalFlowRaw({
      steps: [
        manualFlowStep("s1", "Q", [
          optionsGroup("g", [
            {
              id: "incl",
              kind: "choice",
              titleBg: "Included",
              includedInPackage: true,
            },
            fillerChoice("other", "Other"),
          ]),
        ]),
      ],
    });
    const flow = parseFlow(raw, demoCatalog);
    const option = flow.steps[0]?.groups[0]?.options[0];
    expect(option?.includedInPackage).toBe(true);
  });

  it("rejects an invalid branch id", () => {
    expectParseFlowRejects(minimalFlowRaw({ id: "kitchen" }), /flow\.id/);
  });

  it("rejects duplicate step ids", () => {
    const raw = minimalFlowRaw({
      steps: [
        manualFlowStep("dup", "Q1", [
          optionsGroup("g1", [
            catalogChoiceOption("a", "B06", "A"),
            fillerChoice("b", "B"),
          ]),
        ]),
        manualFlowStep("dup", "Q2", [
          optionsGroup("g2", [
            catalogChoiceOption("c", "B06", "C"),
            fillerChoice("d", "D"),
          ]),
        ]),
      ],
    });
    expectParseFlowRejects(raw, /duplicate step id dup/);
  });

  it("rejects unknown catalog codes", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("priced", "Q", [
            optionsGroup("g", [
              quantityOption("bad", "NOPE", "m2", "X"),
              fillerChoice("b", "B"),
            ]),
          ]),
        ],
      }),
      /unknown catalog code NOPE/,
    );
  });

  it("rejects quantity unit mismatch with catalog", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("priced", "Q", [
            optionsGroup(
              "g",
              [
                quantityOption("walls", "R01", "item", "Стени"),
                fillerChoice("b", "B"),
              ],
              "multiple",
            ),
          ]),
        ],
      }),
      /unit mismatch/,
    );
  });

  it("rejects too few options in a non-measure group", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("one", "Q", [
            optionsGroup("g", [toggleOption("only", "INCL", "Only")]),
          ]),
        ],
      }),
      /options count must be 2\.\.6/,
    );
  });

  it("rejects two groups without titleBg on each group", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("twoGroups", "Q", [
            optionsGroup("g1", [
              catalogChoiceOption("a", "B06", "A"),
              fillerChoice("b", "B"),
            ]),
            optionsGroup(
              "g2",
              [catalogChoiceOption("c", "B06", "C"), fillerChoice("d", "D")],
              "multiple",
            ),
          ]),
        ],
      }),
      /needs titleBg/,
    );
  });

  it("rejects auto advance with quantity options", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          flowStep(
            "autoQty",
            "Q",
            [
              optionsGroup("g", [
                quantityOption("q", "R01", "m2", "Qty"),
                fillerChoice("b", "B"),
              ]),
            ],
            { advance: "auto" },
          ),
        ],
      }),
      /auto advance cannot include quantity/,
    );
  });

  it("requires nextHintBg when requiredGroups is set", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          flowStep(
            "req",
            "Q",
            [
              optionsGroup("g", [
                catalogChoiceOption("a", "B06", "A"),
                fillerChoice("b", "B"),
              ]),
            ],
            { requiredGroups: ["g"] },
          ),
        ],
      }),
      /nextHintBg required/,
    );
  });

  it("rejects quantity with both catalogCode and measureId", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("both", "Q", [
            optionsGroup(
              "g",
              [
                quantityOption("bothFields", "R01", "m2", "Both", {
                  measureId: "area",
                }),
                fillerChoice("b", "B"),
              ],
              "multiple",
            ),
          ]),
        ],
      }),
      /cannot have both catalogCode and measureId/,
    );
  });

  it("rejects quantityFrom pointing at an undefined measureId", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("late", "Q", [
            optionsGroup("g", [
              {
                id: "tile",
                kind: "choice",
                catalogCode: "T01",
                quantityFrom: "missingMeasure",
                titleBg: "Плочки",
              },
              fillerChoice("b", "B"),
            ]),
          ]),
        ],
      }),
      /quantityFrom missingMeasure/,
    );
  });

  it("allows a measure-only group with one quantity option", () => {
    const raw = minimalFlowRaw({
      steps: [
        manualFlowStep("measure", "Q", [
          optionsGroup("g", [
            measureQuantityOption("area", "floorArea", "Площ"),
          ]),
        ]),
      ],
    });
    const flow = parseFlow(raw, demoCatalog);
    expect(flow.steps[0]?.groups[0]?.options[0]?.measureId).toBe("floorArea");
  });

  it("rejects decorative choices without catalogCode or routing", () => {
    expectParseFlowRejects(
      minimalFlowRaw({
        steps: [
          manualFlowStep("decorate", "Q", [
            optionsGroup("g", [
              catalogChoiceOption("a", "B06", "A"),
              { id: "plain", kind: "choice", titleBg: "Plain" },
            ]),
          ]),
        ],
      }),
      /must affect routing, pricing, or package status/,
    );
  });

  it("parses escape effects", () => {
    const raw = minimalFlowRaw({
      steps: [
        flowStep(
          "esc",
          "Q",
          [
            optionsGroup("g", [
              catalogChoiceOption("a", "B06", "A"),
              fillerChoice("b", "B"),
            ]),
          ],
          {
            escape: {
              id: "unknown",
              labelBg: "Не знам",
              lineLabelBg: "Оглед",
              effect: "add_inspection_line",
            },
          },
        ),
      ],
    });
    const flow = parseFlow(raw, demoCatalog);
    expect(flow.steps[0]?.escape?.effect).toBe("add_inspection_line");
  });

  it("parses exterior material branch gates and visibility", () => {
    const flow = parseFlow(
      JSON.parse(readFileSync("content/calculator/exterior.json", "utf8")),
      liveCatalog,
    );
    const tiles = flow.steps[0]?.groups[0]?.options.find(
      (option) => option.id === "tiles",
    );
    expect(tiles?.branchGate).toBe(true);
    expect(flow.steps[1]?.visibleWhen?.optionIds).toEqual(["tiles"]);
    expect(flow.steps[1]?.id).toBe("tilesObjectType");
  });

  it.each([
    ["groupId", { groupId: "", optionIds: ["a"] }, /visibleWhen.groupId/],
    ["optionIds", { groupId: "g", optionIds: [] }, /visibleWhen.optionIds/],
  ] as const)(
    "rejects invalid visibleWhen %s",
    (_label, visibleWhen, pattern) => {
      expectParseFlowRejects(
        minimalFlowRaw({
          steps: [
            flowStep(
              "s1",
              "Q",
              [
                optionsGroup("g", [
                  catalogChoiceOption("a", "B06", "A"),
                  fillerChoice("b", "B"),
                ]),
              ],
              { visibleWhen },
            ),
          ],
        }),
        pattern,
      );
    },
  );
});
