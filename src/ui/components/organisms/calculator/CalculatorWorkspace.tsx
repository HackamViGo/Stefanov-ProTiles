/**
 * @file client calculator wizard shell.
 */
"use client";

import type { ReactElement } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { calculatorWorkspacePanels } from "@/ui/hooks/calculator/workspace/calculatorWorkspacePanels";
import { useCalculatorWorkspaceChrome } from "@/ui/hooks/calculator/workspace/useCalculatorWorkspaceChrome";
import { OfferBar } from "../../molecules/calculator/OfferBar";
import { PromptDialog } from "../../molecules/calculator/PromptDialog";

/**
 * Client workspace: picker, steps, and final offer.
 *
 * @param props - Calculator page view model and navigation copy.
 */
export function CalculatorWorkspace(
  props: CalculatorPageViewModel & {
    initialBranch?: BranchId;
    backLabelBg: string;
    nextLabelBg: string;
  },
): ReactElement {
  const chrome = useCalculatorWorkspaceChrome(props);
  return (
    <>
      {chrome.stepScreen !== null ? (
        <OfferBar
          totalLabel={chrome.barTotalLabel}
          jumpLabelBg={props.copy.offerBarJumpLabelBg}
          hidden={chrome.offerPanelInView}
          onJump={chrome.jumpToOffer}
        />
      ) : null}
      {calculatorWorkspacePanels(chrome, props)}
      <PromptDialog
        prompt={chrome.flow.openPrompt}
        onAnswerAction={chrome.flow.answerPrompt}
        onDismissAction={chrome.flow.dismissPrompt}
      />
    </>
  );
}
