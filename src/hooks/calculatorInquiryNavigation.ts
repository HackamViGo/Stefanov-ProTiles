/**
 * @file client navigation helpers for calculator inquiry hand-off.
 */

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { BranchId } from "@/contracts/calculator/flow";

/**
 * Navigates to contacts with calculator answers encoded in the query string.
 *
 * @param router - Next app router instance.
 * @param branchId - Active branch when known.
 * @param answers - Current flow answers.
 * @param totalLabelBg - Formatted total label when present.
 */
export function navigateToCalculatorInquiry(
  router: AppRouterInstance,
  branchId: BranchId | null,
  answers: FlowAnswers,
  totalLabelBg: string | undefined,
): void {
  const params = new URLSearchParams();
  if (branchId !== null) {
    params.set("calculatorBranch", branchId);
  }
  params.set("calculatorAnswers", JSON.stringify(answers));
  if (totalLabelBg !== undefined) {
    params.set("calculatorTotal", totalLabelBg);
  }
  router.push(`/contacts?${params.toString()}`);
}
