/**
 * @file narrow React contexts for calculator input and output organisms.
 */
"use client";

import { createContext, useContext, type Context } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import type { useCalculatorWorkspaceChrome } from "../workspace/useCalculatorWorkspaceChrome";
import type { resolveCalculatorWorkspaceStepProgress } from "../workspace/resolveCalculatorWorkspaceStepProgress";

type Chrome = ReturnType<typeof useCalculatorWorkspaceChrome>;

/** Input-only flow state consumed by the Step organism. */
type CalculatorInputFlow = Pick<
  Chrome["flow"],
  | "branchId"
  | "answers"
  | "quantityValues"
  | "canGoNext"
  | "attemptedAdvance"
  | "nudgeGroupId"
  | "nudgePromptBg"
  | "flowDefinition"
  | "chooseBranch"
  | "select"
  | "setQuantity"
  | "triggerEscape"
  | "back"
  | "next"
>;

/** Copy required by the Step organism. */
type CalculatorInputCopy = Pick<
  CalculatorPageViewModel["copy"],
  | "categories"
  | "pickerLabelBg"
  | "pickerDurationBg"
  | "freeVisitHref"
  | "freeVisitLabelBg"
  | "quantityErrorBg"
  | "backLabelBg"
  | "nextLabelBg"
>;

/** Data visible to the calculator Step organism. */
export type CalculatorInputSession = {
  /** Copy required by Step controls. */
  copy: CalculatorInputCopy;
  /** Input state and callbacks. */
  flow: CalculatorInputFlow;
  /** Active question step, when one is visible. */
  stepScreen: Chrome["stepScreen"];
  /** Progress among visible steps. */
  stepProgress: ReturnType<typeof resolveCalculatorWorkspaceStepProgress>;
  /** Whether the Step can navigate back. */
  canGoBack: boolean;
};

/** Derived Offer and hand-off state visible to the Offer organism. */
export type CalculatorOutputSession = {
  /** Current Offer view model. */
  estimate: EstimateViewModel;
  /** Active branch view model, when a branch is selected. */
  activeFlow: FlowViewModel | null;
  /** Whether the final Offer is open. */
  isFinal: boolean;
  /** Suffix for collapsed Offer lines. */
  moreLinesSuffixBg: string;
  /** Final Offer layout copy. */
  finalLayout: CalculatorPageViewModel["copy"]["finalLayout"];
  /** Contact-channel copy for the final Offer. */
  finalChannels: CalculatorPageViewModel["copy"]["finalChannels"];
  /** Badge labels for Offer lines. */
  badgeLabels: CalculatorPageViewModel["displayLabels"]["badges"];
  /** Public phone used by the Call action. */
  contactPhone: CalculatorPageViewModel["contactPhone"];
  /** Starts a new calculation. */
  onRestartAction: Chrome["flow"]["restart"];
  /** Sends the Offer hand-off to Contacts. */
  onInquiryAction: Chrome["handleInquiry"];
};

export const CalculatorInputContext =
  createContext<CalculatorInputSession | null>(null);

export const CalculatorOutputContext =
  createContext<CalculatorOutputSession | null>(null);

function useRequiredContext<T>(
  context: Context<T | null>,
  hookName: string,
): T {
  const value = useContext(context);
  if (value === null) {
    throw new Error(
      `${hookName} must be used within CalculatorSessionProvider`,
    );
  }
  return value;
}

/**
 * Reads the calculator input session.
 *
 * @returns Input state for the Step organism.
 * @throws {Error} When used outside the calculator session provider.
 */
export function useCalculatorInputSession(): CalculatorInputSession {
  return useRequiredContext(
    CalculatorInputContext,
    "useCalculatorInputSession",
  );
}

/**
 * Reads the calculator output session.
 *
 * @returns Derived Offer state for the Offer organism.
 * @throws {Error} When used outside the calculator session provider.
 */
export function useCalculatorOutputSession(): CalculatorOutputSession {
  return useRequiredContext(
    CalculatorOutputContext,
    "useCalculatorOutputSession",
  );
}
