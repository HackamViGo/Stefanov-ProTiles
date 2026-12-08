/**
 * @file Shared fixtures for calculator contract tests.
 */

import { parseBranchDocument } from "@/contracts/calculator/branchSchema";
import { filterVisibleSteps } from "@/contracts/calculator/flow";
import type {
  BranchDocument,
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import type { z } from "zod";
import type { branchDocumentSchema } from "@/contracts/calculator/branchSchema";

type BranchStepInput = z.input<typeof branchDocumentSchema>["steps"][number];

const branchChrome: Pick<
  BranchDocument,
  | "backLabelBg"
  | "nextLabelBg"
  | "offerJumpLabelBg"
  | "stepProgressAnnounceBg"
  | "quantityErrorBg"
  | "offerBarJumpLabelBg"
  | "offerBarEmptyTotalBg"
  | "offerMoreLinesSuffixBg"
  | "finalLayout"
> = {
  backLabelBg: "Back",
  nextLabelBg: "Next",
  offerJumpLabelBg: "Jump",
  stepProgressAnnounceBg: "{current}",
  quantityErrorBg: "Qty",
  offerBarJumpLabelBg: "Bar jump",
  offerBarEmptyTotalBg: "Empty",
  offerMoreLinesSuffixBg: "+more",
  finalLayout: {
    readyBadgeBg: "Ready",
    includedToggleBg: "Included",
    afterToggleBg: "After",
  },
};

const emptyFinal: BranchDocument["finalBg"] = {
  titleBg: "final",
  inquiryCtaBg: "cta",
  offerTitleBg: "offer",
  emptyOfferBg: "empty",
  includedGroupBg: "included",
  afterVisitGroupBg: "after",
  totalLabelBg: "total",
  disclaimerBg: "disc",
  restartBg: "restart",
  eyebrowBg: "eyebrow",
};

const calculatorContractSteps: BranchStepInput[] = [
  {
    id: "materialPick",
    questionBg: "Material",
    advance: "auto",
    requiredGroups: [],
    groups: [
      {
        id: "material",
        mode: "exclusive",
        options: [
          {
            id: "pickTiles",
            kind: "choice",
            catalogCode: "X01",
            path: "tiles",
          },
          {
            id: "pickRaised",
            kind: "choice",
            catalogCode: "X02",
            path: "raised",
          },
          {
            id: "pickStone",
            kind: "choice",
            catalogCode: "X03",
            path: "stone",
          },
        ],
      },
    ],
  },
  {
    id: "developedArea",
    questionBg: "Area",
    advance: "auto",
    requiredGroups: [],
    groups: [
      {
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
      },
    ],
    escape: {
      id: "areaUnknown",
      labelBg: "Unknown",
      lineLabelBg: "Inspection",
      effect: "add_inspection_line",
    },
  },
  {
    id: "demolition",
    questionBg: "Demolition",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "demolitionItems",
        mode: "multiple",
        min: 0.5,
        max: 40,
        step: 0.5,
        options: [
          {
            id: "demolishWalls",
            kind: "quantity",
            catalogCode: "R01",
            unit: "m2",
          },
          {
            id: "demolitionNone",
            kind: "choice",
            titleBg: "None",
            clearsGroup: true,
          },
        ],
      },
    ],
  },
  {
    id: "tilesOnly",
    questionBg: "Tiles step",
    advance: "manual",
    requiredGroups: [],
    path: "tiles",
    groups: [
      {
        id: "tilesGroup",
        mode: "exclusive",
        options: [
          {
            id: "tileA",
            kind: "choice",
            catalogCode: "T01",
          },
        ],
      },
    ],
  },
  {
    id: "raisedOnly",
    questionBg: "Raised step",
    advance: "manual",
    requiredGroups: [],
    path: "raised",
    groups: [
      {
        id: "raisedGroup",
        mode: "exclusive",
        options: [
          {
            id: "raisedA",
            kind: "choice",
            catalogCode: "R02",
          },
        ],
      },
    ],
  },
  {
    id: "stoneOnly",
    questionBg: "Stone step",
    advance: "manual",
    requiredGroups: [],
    path: "stone",
    groups: [
      {
        id: "stoneGroup",
        mode: "exclusive",
        options: [
          {
            id: "stoneA",
            kind: "choice",
            catalogCode: "S01",
          },
        ],
      },
    ],
  },
  {
    id: "afterEscape",
    questionBg: "Later",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "tail",
        mode: "exclusive",
        options: [{ id: "tailA", kind: "choice", catalogCode: "Z01" }],
      },
    ],
  },
];

/**
 * One contract fixture: paths, escape, quantities, clearsGroup, measures.
 *
 * @returns Full exterior branch document for calculator tests.
 */
export function calculatorContractFixture(): BranchDocument {
  return parseBranchDocument({
    id: "exterior",
    titleBg: "Exterior",
    finalBg: emptyFinal,
    ...branchChrome,
    steps: calculatorContractSteps,
  });
}

/**
 * Fresh empty step answers for tests (not a production export).
 *
 * @returns Empty selected, quantities and measures maps.
 */
export function freshStepAnswers(): StepAnswers {
  return { selected: {}, quantities: {}, measures: {} };
}

/**
 * Committed exterior step-1 pick for the tiles path in {@link calculatorContractFixture}.
 *
 * @returns Committed answers with `pickTiles` selected.
 */
export function tilesMaterialCommitted(): CommittedAnswers {
  return {
    materialPick: {
      ...freshStepAnswers(),
      selected: { material: ["pickTiles"] },
    },
  };
}

/**
 * Visible steps on the tiles path after step 1 commits in the contract fixture.
 *
 * @returns Branch document and filtered visible steps.
 */
export function visibleTilesPath(): {
  branch: BranchDocument;
  visible: BranchStep[];
} {
  const branch = calculatorContractFixture();
  return {
    branch,
    visible: filterVisibleSteps(branch.steps, tilesMaterialCommitted()),
  };
}

/**
 * Returns one step from {@link calculatorContractFixture} by id.
 *
 * @param stepId - Step id in the contract fixture.
 * @returns Matching step definition.
 */
function contractStep(stepId: string): BranchStep {
  const step = calculatorContractFixture().steps.find(
    (entry) => entry.id === stepId,
  );
  if (step === undefined) {
    throw new Error(`missing step ${stepId}`);
  }
  return step;
}

/**
 * Developed-area step slice from the contract fixture.
 *
 * @returns Escape step with measureValue on the band choice.
 */
export function areaBandEscapeStep(): BranchStep {
  return contractStep("developedArea");
}

/**
 * Demolition step slice from the contract fixture.
 *
 * @returns Quantity, clearsGroup and explicit min/max/step group.
 */
export function quantityClearsGroupStep(): BranchStep {
  return contractStep("demolition");
}

/**
 * Developed-area shape with a `skip_to_final` escape for navigation tests.
 *
 * @returns Step definition whose escape sets `skippedToFinal` in the snapshot.
 * @throws {Error} When the base escape fixture is missing.
 */
export function skipToFinalStep(): BranchStep {
  const base = areaBandEscapeStep();
  const escape = base.escape;
  if (escape === undefined) {
    throw new Error("missing escape");
  }
  return {
    ...base,
    id: "skipToFinalStep",
    escape: { ...escape, id: "skipEscape", effect: "skip_to_final" },
  };
}

/**
 * Bathroom-shaped branch wrapper for isolated schema tests.
 *
 * @param steps - Steps under test.
 * @returns Minimal branch document.
 */
export function makeBranchDocument(steps: BranchStepInput[]): BranchDocument {
  return parseBranchDocument({
    id: "bathroom",
    titleBg: "Bathroom",
    finalBg: emptyFinal,
    ...branchChrome,
    steps,
  });
}
