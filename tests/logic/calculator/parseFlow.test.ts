/**
 * @file parseFlow validation tests (option-schema parser rules).
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import { buildCalculatorCatalog } from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";
import { demoCatalog, fillerChoice, minimalFlowRaw } from "./fixtures";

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
        {
          id: "s1",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "incl",
                  kind: "choice",
                  titleBg: "Included",
                  includedInPackage: true,
                },
                fillerChoice("other", "Other"),
              ],
            },
          ],
        },
      ],
    });
    const flow = parseFlow(raw, demoCatalog);
    const option = flow.steps[0]?.groups[0]?.options[0];
    expect(option?.includedInPackage).toBe(true);
  });

  it("rejects an invalid branch id", () => {
    expect(() =>
      parseFlow(minimalFlowRaw({ id: "kitchen" }), demoCatalog),
    ).toThrow(/flow\.id/);
  });

  it("rejects duplicate step ids", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "dup",
          questionBg: "Q1",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g1",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
        {
          id: "dup",
          questionBg: "Q2",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g2",
              mode: "exclusive",
              options: [
                { id: "c", kind: "choice", catalogCode: "B06", titleBg: "C" },
                fillerChoice("d", "D"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(/duplicate step id dup/);
  });

  it("rejects unknown catalog codes", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "priced",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "bad",
                  kind: "quantity",
                  catalogCode: "NOPE",
                  unit: "m2",
                  titleBg: "X",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /unknown catalog code NOPE/,
    );
  });

  it("rejects quantity unit mismatch with catalog", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "priced",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "multiple",
              options: [
                {
                  id: "walls",
                  kind: "quantity",
                  catalogCode: "R01",
                  unit: "item",
                  titleBg: "Стени",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(/unit mismatch/);
  });

  it("rejects too few options in a non-measure group", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "one",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "only",
                  kind: "toggle",
                  catalogCode: "INCL",
                  titleBg: "Only",
                },
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /options count must be 2\.\.6/,
    );
  });

  it("rejects two groups without titleBg on each group", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "twoGroups",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g1",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },
                fillerChoice("b", "B"),
              ],
            },
            {
              id: "g2",
              mode: "multiple",
              options: [
                { id: "c", kind: "choice", catalogCode: "B06", titleBg: "C" },
                fillerChoice("d", "D"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(/needs titleBg/);
  });

  it("rejects auto advance with quantity options", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "autoQty",
          questionBg: "Q",
          advance: "auto",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "q",
                  kind: "quantity",
                  catalogCode: "R01",
                  unit: "m2",
                  titleBg: "Qty",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /auto advance cannot include quantity/,
    );
  });

  it("requires nextHintBg when requiredGroups is set", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "req",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: ["g"],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(/nextHintBg required/);
  });

  it("rejects quantity with both catalogCode and measureId", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "both",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "multiple",
              options: [
                {
                  id: "bothFields",
                  kind: "quantity",
                  catalogCode: "R01",
                  measureId: "area",
                  unit: "m2",
                  titleBg: "Both",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /cannot have both catalogCode and measureId/,
    );
  });

  it("rejects quantityFrom pointing at an undefined measureId", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "late",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "tile",
                  kind: "choice",
                  catalogCode: "T01",
                  quantityFrom: "missingMeasure",
                  titleBg: "Плочки",
                },
                fillerChoice("b", "B"),
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /quantityFrom missingMeasure/,
    );
  });

  it("allows a measure-only group with one quantity option", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "measure",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "area",
                  kind: "quantity",
                  measureId: "floorArea",
                  titleBg: "Площ",
                },
              ],
            },
          ],
        },
      ],
    });
    const flow = parseFlow(raw, demoCatalog);
    expect(flow.steps[0]?.groups[0]?.options[0]?.measureId).toBe("floorArea");
  });

  it("rejects decorative choices without catalogCode or routing", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "decorate",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },
                { id: "plain", kind: "choice", titleBg: "Plain" },
              ],
            },
          ],
        },
      ],
    });
    expect(() => parseFlow(raw, demoCatalog)).toThrow(
      /must affect routing, pricing, or package status/,
    );
  });

  it("parses escape effects", () => {
    const raw = minimalFlowRaw({
      steps: [
        {
          id: "esc",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },
                fillerChoice("b", "B"),
              ],
            },
          ],
          escape: {
            id: "unknown",
            labelBg: "Не знам",
            lineLabelBg: "Оглед",
            effect: "add_inspection_line",
          },
        },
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
      const raw = minimalFlowRaw({
        steps: [
          {
            id: "s1",
            questionBg: "Q",
            advance: "manual",
            requiredGroups: [],
            visibleWhen,
            groups: [
              {
                id: "g",
                mode: "exclusive",
                options: [
                  {
                    id: "a",
                    kind: "choice",
                    catalogCode: "B06",
                    titleBg: "A",
                  },
                  fillerChoice("b", "B"),
                ],
              },
            ],
          },
        ],
      });
      expect(() => parseFlow(raw, demoCatalog)).toThrow(pattern);
    },
  );
});
