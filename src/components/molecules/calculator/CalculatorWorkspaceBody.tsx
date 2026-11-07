/**
 * @file presentational calculator workspace column.
 */

import type { ReactElement } from "react";
import type { FlowViewModel, EstimateViewModel } from "@/contracts/calculator/viewModels";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { BranchId } from "@/contracts/calculator/flow";
import type { CalculatorPageViewModel } from "@/contracts/calculatorPage";
import type { StepScreen } from "@/hooks/calculatorResolveStepScreen";
import { Button } from "../../atoms/Button";
import { CalculatorCategoryPicker } from "./CalculatorCategoryPicker";
import { CalculatorStep } from "./CalculatorStep";
import { OfferPanel } from "./OfferPanel";
import { FinalOffer } from "./FinalOffer";

/**
 * Presentational workspace column (picker, step, or final).
 *
 * @param props - Wizard state, copy, and event callbacks.
 */
export function CalculatorWorkspaceBody(props: {
  copy: CalculatorPageViewModel["copy"];
  displayLabels: CalculatorPageViewModel["displayLabels"];
  backLabelBg: string;
  nextLabelBg: string;
  branchId: BranchId | null;
  activeFlow: FlowViewModel | null;
  stepScreen: StepScreen | null;
  isFinal: boolean;
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  stepIndex: number;
  canGoNext: boolean;
  estimate: EstimateViewModel;
  onChooseBranch: (branch: BranchId) => void;
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
  onQuantity: (optionId: string, value: string | null) => void;
  onEscape: (escapeId: string) => void;
  onBack: () => void;
  onNext: () => void;
  onRestart: () => void;
  onInquiry: () => void;
  onOfferShortcut: () => void;
}): ReactElement {
  return (
    <div
      id="calculator-workspace"
      className={`calculator-workspace container-content${
        props.stepScreen !== null ? " calculator-workspace--step" : ""
      }`}
    >
      <div id="calculator-step-live" className="sr-only" aria-live="polite" aria-atomic="true" />
      {props.activeFlow !== null ? <h1 className="sr-only">{props.activeFlow.titleBg}</h1> : null}
      {props.branchId === null ? (
        <>
          <CalculatorCategoryPicker
            labelBg={props.copy.pickerLabelBg}
            durationBg={props.copy.pickerDurationBg}
            categories={props.copy.categories}
            onChoose={props.onChooseBranch}
          />
          <p className="calculator-picker__footnote">
            <Button variant="text" href={props.copy.freeVisitHref}>
              {props.copy.freeVisitLabelBg}
            </Button>
          </p>
        </>
      ) : null}
      {props.stepScreen !== null ? (
        <div className="calculator-layout">
          <CalculatorStep
            flow={props.stepScreen.flow}
            step={props.stepScreen.step}
            answers={props.answers}
            quantityValues={props.quantityValues}
            quantityErrorBg={props.copy.quantityErrorBg}
            backLabelBg={props.backLabelBg}
            nextLabelBg={props.nextLabelBg}
            canGoBack={props.stepIndex > 0 || props.branchId !== null}
            canGoNext={props.canGoNext}
            onSelect={props.onSelect}
            onQuantity={props.onQuantity}
            onEscape={props.onEscape}
            onBack={props.onBack}
            onNext={props.onNext}
            offerShortcutLabelBg={props.copy.offerShortcutLabelBg}
            onOfferShortcut={props.onOfferShortcut}
          />
          <OfferPanel
            estimate={props.estimate}
            badgeLabels={props.displayLabels.badges}
            moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
          />
        </div>
      ) : null}
      {props.activeFlow !== null && props.isFinal ? (
        <FinalOffer
          flow={props.activeFlow}
          estimate={props.estimate}
          badgeLabels={props.displayLabels.badges}
          moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
          onRestart={props.onRestart}
          onInquiry={props.onInquiry}
        />
      ) : null}
    </div>
  );
}
