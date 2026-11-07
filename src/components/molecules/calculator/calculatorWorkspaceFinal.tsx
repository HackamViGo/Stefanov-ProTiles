/**
 * @file final-offer block inside the calculator workspace.
 */

import type { ReactElement } from "react";
import type { FlowViewModel, EstimateViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import { FinalOffer } from "./FinalOffer";

/**
 * Renders the final offer screen when the wizard completes.
 *
 * @param props - Flow, estimate, labels, and callbacks.
 */
export function CalculatorWorkspaceFinal(props: {
  flow: FlowViewModel;
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  backLabelBg: string;
  onRestart: () => void;
  onInquiry: () => void;
  onBack: () => void;
}): ReactElement {
  return (
    <FinalOffer
      flow={props.flow}
      estimate={props.estimate}
      badgeLabels={props.badgeLabels}
      moreLinesSuffixBg={props.moreLinesSuffixBg}
      backLabelBg={props.backLabelBg}
      onRestart={props.onRestart}
      onInquiry={props.onInquiry}
      onBack={props.onBack}
    />
  );
}
