/**
 * @file server-side inquiry estimate recompute (O11).
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import { estimateFlow } from "../../contracts/calculator/estimateFlow";
import { loadBranchEstimateContext } from "./loadBranchEstimateContext";

/**
 * Payload slice sent with calculator inquiries.
 */
export type CalculatorInquiryAnswers = {
  /** Branch id. */
  branchId: BranchId;
  /** Client answers. */
  answers: FlowAnswers;
  /** Client-displayed total for tamper check. */
  clientTotalLabelBg?: string;
};

/**
 * Recomputes estimate on the server from stored answers.
 *
 * @param payload - Branch and answers from the client.
 * @returns Server-trusted total label and tariff version.
 */
export function recomputeEstimate(payload: CalculatorInquiryAnswers): {
  totalLabelBg?: string;
  totalMinor: number;
  tariffVersion: string;
  tampered: boolean;
} {
  const { catalog, labels, flow } = loadBranchEstimateContext(payload.branchId);
  const estimate = estimateFlow(flow, catalog, labels, payload.answers);
  const tampered =
    payload.clientTotalLabelBg !== undefined &&
    payload.clientTotalLabelBg !== estimate.totalLabelBg;
  return {
    ...(estimate.totalLabelBg !== undefined
      ? { totalLabelBg: estimate.totalLabelBg }
      : {}),
    totalMinor: estimate.totalMinor,
    tariffVersion: catalog.tariffVersion,
    tampered,
  };
}
