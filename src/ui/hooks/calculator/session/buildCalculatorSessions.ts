/**
 * @file builds narrow input and output slices for calculator organisms.
 */

import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type {
  CalculatorInputSession,
  CalculatorOutputSession,
} from "./calculatorSessionContext";
import type { useCalculatorWorkspaceChrome } from "../workspace/useCalculatorWorkspaceChrome";
import { resolveCalculatorWorkspaceStepProgress } from "../workspace/resolveCalculatorWorkspaceStepProgress";
import { resolveCalculatorOutputEstimate } from "./resolveCalculatorOutputEstimate";

type Chrome = ReturnType<typeof useCalculatorWorkspaceChrome>;

/**
 * Builds the Step organism's input-only session slice.
 *
 * @param chrome - Shared calculator runtime chrome.
 * @param page - Calculator page data.
 * @returns Narrow Step input session.
 */
export function buildCalculatorInputSession(
  chrome: Chrome,
  page: CalculatorPageViewModel,
): CalculatorInputSession {
  const { flow } = chrome;
  return {
    copy: {
      categories: page.copy.categories,
      pickerLabelBg: page.copy.pickerLabelBg,
      pickerDurationBg: page.copy.pickerDurationBg,
      freeVisitHref: page.copy.freeVisitHref,
      freeVisitLabelBg: page.copy.freeVisitLabelBg,
      quantityErrorBg: page.copy.quantityErrorBg,
      backLabelBg: page.copy.backLabelBg,
      nextLabelBg: page.copy.nextLabelBg,
    },
    flow: {
      branchId: flow.branchId,
      answers: flow.answers,
      quantityValues: flow.quantityValues,
      canGoNext: flow.canGoNext,
      attemptedAdvance: flow.attemptedAdvance,
      nudgeGroupId: flow.nudgeGroupId,
      nudgePromptBg: flow.nudgePromptBg,
      flowDefinition: flow.flowDefinition,
      chooseBranch: flow.chooseBranch,
      select: flow.select,
      setQuantity: flow.setQuantity,
      triggerEscape: flow.triggerEscape,
      back: flow.back,
      next: flow.next,
    },
    stepScreen: chrome.stepScreen,
    stepProgress: resolveCalculatorWorkspaceStepProgress(
      flow.flowDefinition,
      flow.answers,
      chrome.stepScreen?.step.index,
    ),
    canGoBack: flow.stepIndex > 0 || flow.branchId !== null,
  };
}

/**
 * Builds the Offer organism's derived output and hand-off session slice.
 *
 * @param chrome - Shared calculator runtime chrome.
 * @param page - Calculator page data.
 * @returns Narrow Offer output session.
 */
export function buildCalculatorOutputSession(
  chrome: Chrome,
  page: CalculatorPageViewModel,
): CalculatorOutputSession {
  const { flow } = chrome;
  return {
    estimate: resolveCalculatorOutputEstimate({
      flowDefinition: flow.flowDefinition,
      answers: flow.answers,
      estimate: flow.estimate,
      isFinal: flow.isFinal,
    }),
    activeFlow: chrome.activeFlow,
    isFinal: flow.isFinal,
    moreLinesSuffixBg: page.copy.offerMoreLinesSuffixBg,
    finalLayout: page.copy.finalLayout,
    finalChannels: page.copy.finalChannels,
    badgeLabels: page.displayLabels.badges,
    contactPhone: page.contactPhone,
    onRestartAction: flow.restart,
    onInquiryAction: chrome.handleInquiry,
  };
}
