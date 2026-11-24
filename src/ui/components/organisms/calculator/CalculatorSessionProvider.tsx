/**
 * @file client session provider for the calculator input and output organisms.
 */
"use client";

import type { ReactElement, ReactNode } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import {
  CalculatorInputContext,
  CalculatorOutputContext,
} from "@/ui/hooks/calculator/session/calculatorSessionContext";
import {
  buildCalculatorInputSession,
  buildCalculatorOutputSession,
} from "@/ui/hooks/calculator/session/buildCalculatorSessions";
import { useCalculatorWorkspaceChrome } from "@/ui/hooks/calculator/workspace/useCalculatorWorkspaceChrome";
import { OfferBar } from "../../molecules/calculator/OfferBar";
import { PromptDialog } from "../../molecules/calculator/PromptDialog";

type CalculatorSessionProviderProps = {
  /** Page copy and parsed calculator data. */
  page: CalculatorPageViewModel;
  /** Branch selected through the calculator URL. */
  initialBranch?: BranchId;
  /** Step and Offer organisms rendered inside the shared session. */
  children: ReactNode;
};

/**
 * Owns calculator runtime state and arranges the shared session shell.
 *
 * @param props - Page data, optional initial branch, and organism children.
 * @returns Calculator session providers and shared workspace chrome.
 */
export function CalculatorSessionProvider(
  props: CalculatorSessionProviderProps,
): ReactElement {
  const chrome = useCalculatorWorkspaceChrome({
    ...props.page,
    ...(props.initialBranch !== undefined
      ? { initialBranch: props.initialBranch }
      : {}),
  });
  const input = buildCalculatorInputSession(chrome, props.page);
  const output = buildCalculatorOutputSession(chrome, props.page);
  const hasStep = chrome.stepScreen !== null;
  const workspaceClassName = `calculator-workspace container-content${
    hasStep ? " calculator-workspace--step" : ""
  }`;
  return (
    <CalculatorInputContext.Provider value={input}>
      <CalculatorOutputContext.Provider value={output}>
        {hasStep ? (
          <OfferBar
            totalLabel={chrome.barTotalLabel}
            jumpLabelBg={props.page.copy.offerBarJumpLabelBg}
            hidden={chrome.offerPanelInView}
            onJump={chrome.jumpToOffer}
          />
        ) : null}
        <div id="calculator-workspace" className={workspaceClassName}>
          <div
            id="calculator-step-live"
            className="sr-only"
            aria-live="polite"
            aria-atomic="true"
          />
          {chrome.activeFlow?.titleBg !== undefined ? (
            <h1 className="sr-only">{chrome.activeFlow.titleBg}</h1>
          ) : null}
          {hasStep ? (
            <div className="calculator-layout">{props.children}</div>
          ) : (
            props.children
          )}
        </div>
        <PromptDialog
          prompt={chrome.flow.openPrompt}
          onAnswerAction={chrome.flow.answerPrompt}
          onDismissAction={chrome.flow.dismissPrompt}
        />
      </CalculatorOutputContext.Provider>
    </CalculatorInputContext.Provider>
  );
}
