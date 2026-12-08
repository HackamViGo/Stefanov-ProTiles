/**
 * @file branch and hub schema tests.
 */

import { describe, expect, it } from "vitest";
import type { z } from "zod";

import { resolveQuantityInputIssue } from "@/contracts/calculator/answers";
import {
  branchGroupSchema,
  parseBranchDocument,
} from "@/contracts/calculator/branchSchema";
import { parseCalculatorPage } from "@/contracts/calculator/calculatorPageSchema";
import {
  areaBandEscapeStep,
  makeBranchDocument,
  quantityClearsGroupStep,
} from "../../helpers/calculatorFixtures";

type GroupInput = z.input<typeof branchGroupSchema>;

const validHubPageInput = {
  heroEyebrowBg: "E",
  heroTitleBg: "T",
  heroLeadBg: "L",
  pickerLabelBg: "P",
  pickerDurationBg: "D",
  resumeBadgeBg: "rb",
  resumeTitleBg: "rt",
  resumeContinueBg: "rc",
  resumeRestartBg: "rr",
  categories: [
    { id: "bathroom", titleBg: "B", descriptionBg: "b" },
    { id: "interior", titleBg: "I", descriptionBg: "i" },
    { id: "exterior", titleBg: "E", descriptionBg: "e" },
    { id: "staircase", titleBg: "S", descriptionBg: "s" },
  ],
} as const;

describe("branchSchema — groups and steps", () => {
  // spec: C4.1-1
  it("accepts exclusive and multiple group modes", () => {
    const doc = makeBranchDocument([
      {
        id: "s1",
        questionBg: "Q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "exclusiveGroup",
            mode: "exclusive",
            options: [{ id: "a", kind: "choice", catalogCode: "A01" }],
          },
          {
            id: "multipleGroup",
            mode: "multiple",
            options: [{ id: "b", kind: "choice", catalogCode: "B01" }],
          },
        ],
      },
    ]);
    const parsed = parseBranchDocument(doc);
    expect(parsed.steps[0]?.groups[0]?.mode).toBe("exclusive");
    expect(parsed.steps[0]?.groups[1]?.mode).toBe("multiple");
  });
});

describe("branchSchema — advance modes", () => {
  // spec: C4.1-2
  it("accepts auto and manual advance on steps", () => {
    const doc = makeBranchDocument([
      {
        id: "autoStep",
        questionBg: "Auto",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "exclusive",
            options: [{ id: "o", kind: "choice", catalogCode: "O01" }],
          },
        ],
      },
      {
        id: "manualStep",
        questionBg: "Manual",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g2",
            mode: "exclusive",
            options: [{ id: "p", kind: "choice", catalogCode: "P01" }],
          },
        ],
      },
    ]);
    const parsed = parseBranchDocument(doc);
    expect(parsed.steps[0]?.advance).toBe("auto");
    expect(parsed.steps[1]?.advance).toBe("manual");
  });
});

describe("branchSchema — hub page", () => {
  // spec: C10-1
  it("parseCalculatorPage accepts hub copy keys defined in the schema", () => {
    const parsed = parseCalculatorPage(validHubPageInput);
    expect(parsed.resumeBadgeBg).toBe("rb");
  });

  // spec: C10-1
  it("parseCalculatorPage rejects an extra hub copy key", () => {
    expect(() =>
      parseCalculatorPage({ ...validHubPageInput, extraHubKeyBg: "x" }),
    ).toThrow();
  });

  // spec: C10-2
  it("parseBranchDocument requires branch navigation copy on the branch JSON", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([areaBandEscapeStep()]),
    );
    expect(parsed.backLabelBg).toBe("Back");
    expect(parsed.finalLayout.readyBadgeBg).toBe("Ready");
  });
});

describe("branchSchema — escape effects", () => {
  // spec: C4.1-3
  it("accepts escape effects add_inspection_line and skip_to_final", () => {
    const step = areaBandEscapeStep();
    const parsed = parseBranchDocument(
      makeBranchDocument([
        step,
        {
          ...step,
          id: "skip",
          escape: {
            id: "skipId",
            labelBg: "Skip",
            lineLabelBg: "Skip line",
            effect: "skip_to_final",
          },
        },
      ]),
    );
    expect(parsed.steps[0]?.escape?.effect).toBe("add_inspection_line");
    expect(parsed.steps[1]?.escape?.effect).toBe("skip_to_final");
  });
});

describe("branchSchema — group defaults", () => {
  // spec: C4.5-3
  it("defaults group min, max and step when omitted in raw JSON", () => {
    const rawGroup: GroupInput = {
      id: "developedBand",
      mode: "exclusive",
      options: [
        {
          id: "bandSmall",
          kind: "choice",
          catalogCode: "B01",
          measureId: "area",
          measureValue: 15,
        },
      ],
    };
    const parsedGroup = branchGroupSchema.parse(rawGroup);
    expect(parsedGroup.min).toBe(0);
    expect(parsedGroup.max).toBe(1000);
    expect(parsedGroup.step).toBe(1);

    const parsed = parseBranchDocument(
      makeBranchDocument([areaBandEscapeStep(), quantityClearsGroupStep()]),
    );
    const demolition = parsed.steps.find((step) => step.id === "demolition");
    const demolitionGroup = demolition?.groups[0];
    if (demolitionGroup === undefined) {
      throw new Error("missing demolition group");
    }
    expect(demolitionGroup.min).toBe(0.5);
    expect(demolitionGroup.max).toBe(40);
    expect(demolitionGroup.step).toBe(0.5);
    expect(resolveQuantityInputIssue("0.25", demolitionGroup)).toBe("belowMin");
  });
});

describe("branchSchema — catalog options", () => {
  // spec: C11-7
  it("rejects catalog options that carry their own titleBg", () => {
    expect(() =>
      parseBranchDocument(
        makeBranchDocument([
          {
            id: "bad",
            questionBg: "Q",
            advance: "manual",
            requiredGroups: [],
            groups: [
              {
                id: "g",
                mode: "exclusive",
                options: [
                  {
                    id: "q",
                    kind: "choice",
                    catalogCode: "Q01",
                    titleBg: "Duplicate",
                  },
                ],
              },
            ],
          },
        ]),
      ),
    ).toThrow();
  });

  // spec: C11-2
  it("rejects quantity options without a unit", () => {
    expect(() =>
      parseBranchDocument(
        makeBranchDocument([
          {
            id: "bad",
            questionBg: "Q",
            advance: "manual",
            requiredGroups: [],
            groups: [
              {
                id: "g",
                mode: "multiple",
                options: [
                  {
                    id: "q",
                    kind: "quantity",
                    catalogCode: "Q01",
                  },
                ],
              },
            ],
          },
        ]),
      ),
    ).toThrow();
  });
});
