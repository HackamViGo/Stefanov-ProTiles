/**
 * @file scroll, inquiry, and live offer-bar state for the workspace shell.
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { useCalculatorFlow } from "@/ui/hooks/calculator/useCalculatorFlow";
import { navigateToCalculatorInquiry } from "@/ui/hooks/calculator/inquiry/calculatorInquiryNavigation";
import {
  calculatorScrollBehavior,
  readPrefersReducedMotion,
} from "@/ui/hooks/calculator/flow/effects/calculatorFlowMotion";
import { scrollCalculatorWorkspace } from "@/ui/hooks/calculator/flow/effects/calculatorFlowStepDom";
import { resolveStepScreen } from "@/ui/hooks/calculator/workspace/calculatorResolveStepScreen";
import { useOfferBarPanelInView } from "@/ui/hooks/calculator/workspace/useOfferBarPanelInView";

type WorkspaceChromeProps = CalculatorPageViewModel & {
  initialBranch?: BranchId;
  backLabelBg: string;
  nextLabelBg: string;
};

/**
 * Workspace shell state that is not markup.
 *
 * @param props - Calculator page view model and navigation copy.
 * @returns Flow, derived screens, and shell callbacks.
 */
export function useCalculatorWorkspaceChrome(props: WorkspaceChromeProps) {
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
  const offerPanelInView = useOfferBarPanelInView(
    stepScreen !== null,
    flow.stepIndex + flow.estimate.lines.length,
  );
  const jumpToOffer = useCallback((): void => {
    const behavior = calculatorScrollBehavior(readPrefersReducedMotion());
    document
      .getElementById("calculator-offer-summary")
      ?.scrollIntoView({ behavior, block: "start" });
  }, []);
  const handleInquiry = useCallback((): void => {
    navigateToCalculatorInquiry(
      router,
      flow.branchId,
      flow.answers,
      flow.estimate.totalLabelBg,
    );
  }, [router, flow.branchId, flow.answers, flow.estimate.totalLabelBg]);

  return {
    flow,
    stepScreen,
    offerPanelInView,
    jumpToOffer,
    handleInquiry,
    barTotalLabel:
      flow.estimate.totalLabelBg ?? props.copy.offerBarEmptyTotalBg,
    activeFlow: flow.branchId !== null ? props.flows[flow.branchId] : null,
  };
}
