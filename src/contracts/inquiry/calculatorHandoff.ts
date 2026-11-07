/**
 * @file parse calculator inquiry query params from the contacts hand-off.
 */

import type { BranchId } from "../calculator/flow";

/**
 * Parsed calculator fields from `/contacts?...` navigation.
 */
export type CalculatorHandoff = {
  /** Branch id from the final screen. */
  branchId: BranchId;
  /** Serialised {@link FlowAnswers} JSON. */
  answersJson: string;
  /** Client-formatted total when supplied. */
  clientTotalLabelBg?: string;
};

const BRANCH_IDS: BranchId[] = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
];

const BRANCH_TO_SERVICE: Record<BranchId, string> = {
  bathroom: "bathroom",
  interior: "interior",
  exterior: "exterior",
  staircase: "stairs",
};

/**
 * Maps a calculator branch id to the contacts service select value.
 *
 * @param branchId - Calculator branch.
 * @returns contacts.json serviceCategories value.
 */
export function calculatorBranchToServiceCategory(branchId: BranchId): string {
  return BRANCH_TO_SERVICE[branchId];
}

function readParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key)?.trim();
  return value === "" || value === undefined ? undefined : value;
}

/**
 * Reads calculator hand-off query params when present and valid.
 *
 * @param params - Contacts page search params.
 * @returns Hand-off payload or undefined when not a calculator inquiry.
 */
export function parseCalculatorHandoff(
  params: URLSearchParams,
): CalculatorHandoff | undefined {
  const branchRaw = readParam(params, "calculatorBranch");
  const answersJson = readParam(params, "calculatorAnswers");
  if (branchRaw === undefined || answersJson === undefined) {
    return undefined;
  }
  if (!BRANCH_IDS.includes(branchRaw as BranchId)) {
    return undefined;
  }
  try {
    JSON.parse(answersJson);
  } catch {
    return undefined;
  }
  const clientTotalLabelBg = readParam(params, "calculatorTotal");
  return {
    branchId: branchRaw as BranchId,
    answersJson,
    ...(clientTotalLabelBg !== undefined ? { clientTotalLabelBg } : {}),
  };
}
