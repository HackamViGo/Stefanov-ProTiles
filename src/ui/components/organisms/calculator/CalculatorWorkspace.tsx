/**
 * @file client calculator wizard shell.
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, type ReactElement } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { useCalculatorFlow } from "@/ui/hooks/calculator/useCalculatorFlow";
import { useOfferBarPanelInView } from "@/ui/hooks/calculator/workspace/useOfferBarPanelInView";
import { resolveStepScreen } from "@/ui/hooks/calculator/workspace/calculatorResolveStepScreen";
import { navigateToCalculatorInquiry } from "@/ui/hooks/calculator/inquiry/calculatorInquiryNavigation";
import {
  calculatorScrollBehavior,
  readPrefersReducedMotion,
} from "@/ui/hooks/calculator/flow/effects/calculatorFlowMotion";
import { scrollCalculatorWorkspace } from "@/ui/hooks/calculator/flow/effects/calculatorFlowStepDom";
import { OfferBar } from "../../molecules/calculator/OfferBar";
import { PromptDialog } from "../../molecules/calculator/PromptDialog";
import { CalculatorWorkspaceBody } from "../../molecules/calculator/CalculatorWorkspaceBody";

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
  const router = useRouter();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollCalculatorWorkspace();
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);

  const flow = useCalculatorFlow({
    flowDefinitions: props.flowDefinitions,
    flows: props.flows,
    catalog: props.catalog,
    displayLabels: props.displayLabels,
    ...(props.initialBranch !== undefined
      ? { initialBranch: props.initialBranch }
      : {}),
    backLabelBg: props.backLabelBg,
    nextLabelBg: props.nextLabelBg,
    stepProgressAnnounceBg: props.copy.stepProgressAnnounceBg,
  });

  const stepScreen = resolveStepScreen(
    flow.branchId,
    props.flows,
    flow.currentStep,
    flow.isFinal,
  );
  const offerBarObserveKey = flow.stepIndex + flow.estimate.lines.length;
  const offerPanelInView = useOfferBarPanelInView(
    stepScreen !== null,
    offerBarObserveKey,
  );

  const jumpToOffer = useCallback((): void => {
    const behavior = calculatorScrollBehavior(readPrefersReducedMotion());
    document
      .getElementById("calculator-offer-summary")
      ?.scrollIntoView({ behavior, block: "start" });
  }, []);

  const barTotalLabel =
    flow.estimate.totalLabelBg ?? props.copy.offerBarEmptyTotalBg;

  const handleInquiry = useCallback((): void => {
    navigateToCalculatorInquiry(
      router,
      flow.branchId,
      flow.answers,
      flow.estimate.totalLabelBg,
    );
  }, [router, flow.branchId, flow.answers, flow.estimate.totalLabelBg]);

  const activeFlow = flow.branchId !== null ? props.flows[flow.branchId] : null;

  return (
    <>
      {stepScreen !== null ? (
        <OfferBar
          totalLabel={barTotalLabel}
          jumpLabelBg={props.copy.offerBarJumpLabelBg}
          hidden={offerPanelInView}
          onJump={jumpToOffer}
        />
      ) : null}
      <CalculatorWorkspaceBody
        copy={props.copy}
        displayLabels={props.displayLabels}
        backLabelBg={props.backLabelBg}
        nextLabelBg={props.nextLabelBg}
        branchId={flow.branchId}
        activeFlow={activeFlow}
        flowDefinition={flow.flowDefinition}
        stepScreen={stepScreen}
        isFinal={flow.isFinal}
        answers={flow.answers}
        quantityValues={flow.quantityValues}
        stepIndex={flow.stepIndex}
        canGoNext={flow.canGoNext}
        estimate={flow.estimate}
        onChooseBranch={flow.chooseBranch}
        onSelect={flow.select}
        onQuantity={flow.setQuantity}
        onEscape={flow.triggerEscape}
        onBack={flow.back}
        onNext={flow.next}
        onRestart={flow.restart}
        onInquiry={handleInquiry}
        onOfferShortcut={jumpToOffer}
        contactPhone={props.contactPhone}
      />
      <PromptDialog
        prompt={flow.openPrompt}
        onAnswer={flow.answerPrompt}
        onDismiss={flow.dismissPrompt}
      />
    </>
  );
}
