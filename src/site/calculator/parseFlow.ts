/**
 * @file validates content/calculator flow JSON.
 */

import type { BranchId, FlowDefinition } from "../../contracts/calculator/flow";
import type { CalculatorCatalog } from "../../contracts/calculator/catalog";
import { assertString, pathAtIndex } from "./parseFlowAssert";
import { parseStep } from "./parseFlowStep";
import { validateFlowSteps } from "./parseFlowValidate";

const BRANCH_IDS: BranchId[] = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
];

const FINAL_COPY_KEYS = [
  "titleBg",
  "inquiryCtaBg",
  "offerTitleBg",
  "emptyOfferBg",
  "includedGroupBg",
  "afterVisitGroupBg",
  "disclaimerBg",
  "restartBg",
  "eyebrowBg",
  "photosHintBg",
  "priorityOfferBg",
] as const;

function parseFinalCopy(
  record: Record<string, unknown>,
): FlowDefinition["finalBg"] {
  const finalRecord = record["finalBg"];
  if (typeof finalRecord !== "object" || finalRecord === null) {
    throw new Error("flow.finalBg must be an object");
  }
  const final = finalRecord as Record<string, unknown>;
  for (const key of FINAL_COPY_KEYS) {
    assertString(final[key], `flow.finalBg.${key}`);
  }
  const totalLabelBg = final["totalLabelBg"] ?? final["totalRowLabelBg"];
  assertString(totalLabelBg, "flow.finalBg.totalLabelBg");
  return {
    titleBg: final["titleBg"] as string,
    inquiryCtaBg: final["inquiryCtaBg"] as string,
    offerTitleBg: final["offerTitleBg"] as string,
    emptyOfferBg: final["emptyOfferBg"] as string,
    includedGroupBg: final["includedGroupBg"] as string,
    afterVisitGroupBg: final["afterVisitGroupBg"] as string,
    totalLabelBg,
    disclaimerBg: final["disclaimerBg"] as string,
    restartBg: final["restartBg"] as string,
    eyebrowBg: final["eyebrowBg"] as string,
    photosHintBg: final["photosHintBg"] as string,
    priorityOfferBg: final["priorityOfferBg"] as string,
  };
}

/**
 * Parses and validates a calculator flow JSON object.
 *
 * @param raw - Parsed JSON from content/calculator/<branch>.json.
 * @param catalog - Catalog for code existence checks.
 * @returns Validated flow definition.
 * @throws {Error} When validation fails.
 */
export function parseFlow(
  raw: unknown,
  catalog: CalculatorCatalog,
): FlowDefinition {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("flow must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  const id = record["id"];
  if (typeof id !== "string" || !BRANCH_IDS.includes(id as BranchId)) {
    throw new Error("flow.id must be a valid BranchId");
  }
  assertString(record["titleBg"], "flow.titleBg");
  if (!Array.isArray(record["steps"])) {
    throw new Error("flow.steps must be an array");
  }
  const steps = record["steps"].map((item, index) =>
    parseStep(item, pathAtIndex("flow.steps", index)),
  );
  validateFlowSteps(steps, catalog);
  return {
    id: id as BranchId,
    titleBg: record["titleBg"],
    steps,
    finalBg: parseFinalCopy(record),
  };
}
