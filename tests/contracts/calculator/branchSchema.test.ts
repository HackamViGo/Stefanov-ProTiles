/**
 * @file branch and hub schema tests.
 */

import { describe, expect, it } from "vitest";
import type { z } from "zod";

import { resolveQuantityInputIssue } from "@/contracts/calculator/answers";
import {
  branchDocumentSchema,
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
  soonBadgeBg: "soon",
  resumeBadgeBg: "rb",
  resumeTitleBg: "rt",
  resumeBodyBg: "rbody",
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

  // spec: C3-14
  it("parseCalculatorPage accepts available false on a hub category", () => {
    const parsed = parseCalculatorPage({
      ...validHubPageInput,
      categories: [
        { id: "bathroom", titleBg: "B", descriptionBg: "b" },
        {
          id: "interior",
          titleBg: "I",
          descriptionBg: "i",
          available: false,
        },
        { id: "exterior", titleBg: "E", descriptionBg: "e" },
        { id: "staircase", titleBg: "S", descriptionBg: "s" },
      ],
    });
    expect(parsed.categories[1]?.available).toBe(false);
  });

  // spec: C4.4-4
  it("parseCalculatorPage keeps resumeBodyBg with the other resume keys", () => {
    const parsed = parseCalculatorPage(validHubPageInput);
    expect(parsed.resumeBodyBg).toBe("rbody");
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

describe("branchSchema — group quantity limits", () => {
  // spec: C4.5-3
  it("applies group min and max to every quantity option in the group", () => {
    const parsed = branchGroupSchema.parse({
      id: "developedBand",
      mode: "multiple",
      min: 2,
      max: 30,
      step: 0.5,
      options: [
        {
          id: "walls",
          kind: "quantity",
          catalogCode: "R01",
          unit: "m2",
        },
        {
          id: "floor",
          kind: "quantity",
          catalogCode: "R02",
          unit: "linear_m",
        },
      ],
    });
    for (const option of parsed.options) {
      expect(option.min).toBe(2);
      expect(option.max).toBe(30);
      expect(option.step).toBe(0.5);
    }
  });
});

describe("branchSchema — quantity option step defaults", () => {
  // spec: C4.5-3
  it("defaults quantity option step from unit when group step is omitted", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "qty",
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
                  unit: "m2",
                },
              ],
            },
          ],
        },
      ]),
    );
    const option = parsed.steps[0]?.groups[0]?.options[0];
    expect(option?.step).toBe(0.1);
  });
});

describe("branchSchema — piece and cm step defaults", () => {
  // spec: C4.5-3
  it("defaults step to 1 for piece and cm quantity options", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "stair",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "dimensions",
              mode: "multiple",
              options: [
                {
                  id: "count",
                  kind: "quantity",
                  catalogCode: "ST01",
                  unit: "item",
                },
                {
                  id: "width",
                  kind: "quantity",
                  catalogCode: "ST02",
                  unit: "cm",
                },
              ],
            },
          ],
        },
      ]),
    );
    const options = parsed.steps[0]?.groups[0]?.options ?? [];
    expect(options.map((option) => option.step)).toEqual([1, 1]);
  });
});

describe("branchSchema — base package", () => {
  // spec: C8-14
  it("accepts basePackage on a group", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "size",
          questionBg: "Q",
          advance: "auto",
          requiredGroups: ["packages"],
          groups: [
            {
              id: "packages",
              mode: "exclusive",
              basePackage: true,
              options: [{ id: "small", kind: "choice", catalogCode: "B01" }],
            },
          ],
        },
      ]),
    );
    expect(parsed.steps[0]?.groups[0]?.basePackage).toBe(true);
  });
});

describe("branchSchema — routesToFinal", () => {
  // spec: C4.1-9
  it("accepts routesToFinal on an option", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "size",
          questionBg: "Q",
          advance: "auto",
          requiredGroups: [],
          groups: [
            {
              id: "packages",
              mode: "exclusive",
              options: [
                {
                  id: "other",
                  kind: "choice",
                  catalogCode: "B07",
                  routesToFinal: true,
                },
              ],
            },
          ],
        },
      ]),
    );
    expect(parsed.steps[0]?.groups[0]?.options[0]?.routesToFinal).toBe(true);
  });
});

describe("branchSchema — step prompt", () => {
  // spec: C4.1-10
  it("accepts a step prompt with watch and yesAddsLineOf", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "demolition",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "items",
              mode: "multiple",
              options: [
                {
                  id: "walls",
                  kind: "quantity",
                  catalogCode: "R01",
                  unit: "m2",
                },
              ],
            },
          ],
          prompt: {
            id: "debris",
            titleBg: "Debris",
            bodyBg: "Body",
            yesBg: "Yes",
            noBg: "No",
            showWhen: "anyPositiveQuantity",
            watch: ["walls"],
            yesAddsLineOf: "R05",
          },
        },
      ]),
    );
    expect(parsed.steps[0]?.prompt?.yesAddsLineOf).toBe("R05");
  });
});

describe("branchSchema — nudge groups", () => {
  // spec: C4.1-11
  it("accepts nudgeGroups on a step", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "details",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "extras",
              mode: "multiple",
              options: [
                {
                  id: "pattern",
                  kind: "choice",
                  catalogCode: "P01",
                },
              ],
            },
          ],
          nudgeGroups: [{ groupId: "extras", promptBg: "Pick a pattern" }],
        },
      ]),
    );
    expect(parsed.steps[0]?.nudgeGroups?.[0]?.promptBg).toBe("Pick a pattern");
  });
});

describe("branchSchema — step hints", () => {
  // spec: C10-8
  it("accepts optional hintBg on a step", () => {
    const parsed = parseBranchDocument(
      makeBranchDocument([
        {
          id: "withHint",
          questionBg: "Q",
          hintBg: "Pick one to continue.",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [{ id: "o", kind: "choice", catalogCode: "O01" }],
            },
          ],
        },
      ]),
    );
    expect(parsed.steps[0]?.hintBg).toBe("Pick one to continue.");
  });
});

describe("branchSchema — choose to continue", () => {
  // spec: C10-7
  it("requires chooseToContinueBg on the branch chrome", () => {
    const doc = makeBranchDocument([areaBandEscapeStep()]);
    expect(doc.chooseToContinueBg).toBe("Choose");
    const withoutChoose = { ...doc };
    delete (withoutChoose as { chooseToContinueBg?: string })
      .chooseToContinueBg;
    expect(branchDocumentSchema.safeParse(withoutChoose).success).toBe(false);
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
});
