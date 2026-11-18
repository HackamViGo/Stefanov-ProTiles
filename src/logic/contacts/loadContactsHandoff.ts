/**
 * @file builds the trusted calculator offer view model for /contacts.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import {
  calculatorBranchToServiceCategory,
  parseCalculatorHandoff,
} from "../../contracts/calculator/calculatorHandoff";
import { parseFlowAnswers } from "../../contracts/calculator/parseFlowAnswers";
import { estimateFlow } from "../../contracts/calculator/estimateFlow";
import { mapEstimateViewModel } from "../../contracts/calculator/mapEstimateViewModel";
import { fillCountTemplate } from "../../contracts/calculator/fillCountTemplate";
import type {
  ContactsHandoffCopy,
  ContactsHandoffViewModel,
} from "../../contracts/contacts/contactsHandoff";
import { readContentJson } from "../shared/readContentJson";
import { loadBranchEstimateContext } from "../calculator/loadBranchEstimateContext";
import { parseCalculatorPageCopy } from "../calculator/parseCalculatorPageCopy";

/**
 * Loads a server-trusted hand-off summary from URL params.
 *
 * @param params - Contacts query string.
 * @param copy - Hand-off copy from Data.
 * @returns View model or `undefined` when params are missing or invalid.
 */
export function loadContactsHandoff(
  params: URLSearchParams,
  copy: ContactsHandoffCopy,
): ContactsHandoffViewModel | undefined {
  try {
    const handoff = parseCalculatorHandoff(params);
    if (handoff === undefined) {
      return undefined;
    }
    const answers = parseFlowAnswers(JSON.parse(handoff.answersJson));
    const { catalog, labels, flow } = loadBranchEstimateContext(
      handoff.branchId,
    );
    const pure = estimateFlow(flow, catalog, labels, answers);
    const estimate = mapEstimateViewModel(pure, flow);
    const includedCount = estimate.lines.filter(
      (line) => line.group === "included",
    ).length;
    const pageCopy = parseCalculatorPageCopy(
      readContentJson("content/calculator/calculator-page.json"),
    );
    return {
      branchId: handoff.branchId,
      branchTitleBg: flow.finalBg.titleBg,
      serviceCategory: calculatorBranchToServiceCategory(handoff.branchId),
      estimate,
      badgeLabels: labels.badges,
      moreLinesSuffixBg: pageCopy.offerMoreLinesSuffixBg,
      badgeBg: copy.badgeBg,
      totalLabelBg: copy.totalLabelBg,
      detailsToggleBg: fillCountTemplate(copy.detailsToggleBg, includedCount),
      changeLabelBg: copy.changeLabelBg,
      changeHref: `/calculator?category=${handoff.branchId}`,
      serviceHintBg: copy.serviceHintBg,
      steps: copy.steps,
    };
  } catch {
    return undefined;
  }
}
