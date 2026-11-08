/**
 * @file presentational calculator workspace column.
 */

import type { ReactElement } from "react";
import { CalculatorWorkspacePicker } from "./CalculatorWorkspacePicker";
import { CalculatorStep } from "./CalculatorStep";
import { OfferPanel } from "./OfferPanel";
import { CalculatorWorkspaceFinal } from "./calculatorWorkspaceFinal";
import type { CalculatorWorkspaceBodyProps } from "./calculatorWorkspaceBodyTypes";

export type { CalculatorWorkspaceBodyProps } from "./calculatorWorkspaceBodyTypes";

/**
 * Presentational workspace column (picker, step, or final).
 *
 * @param props - Wizard state, copy, and event callbacks.
 */
export function CalculatorWorkspaceBody(
  props: CalculatorWorkspaceBodyProps,
): ReactElement {
  return (
    <div
      id="calculator-workspace"
      className={`calculator-workspace container-content${props.stepScreen !== null ? "calculator-workspace--step" : ""}`}
    >
      <div
        id="calculator-step-live"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      />
      {props.activeFlow?.titleBg !== undefined ? (
        <h1 className="sr-only">{props.activeFlow.titleBg}</h1>
      ) : null}
      {props.branchId === null ? (
        <CalculatorWorkspacePicker
          copy={props.copy}
          onChoose={props.onChooseBranch}
        />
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
      {props.activeFlow !== null &&
      props.isFinal &&
      props.flowDefinition !== null ? (
        <CalculatorWorkspaceFinal
          flow={props.activeFlow}
          flowDefinition={props.flowDefinition}
          answers={props.answers}
          estimate={props.estimate}
          badgeLabels={props.displayLabels.badges}
          moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
          finalChannels={props.copy.finalChannels}
          contactPhone={props.contactPhone}
          onRestart={props.onRestart}
          onInquiry={props.onInquiry}
        />
      ) : null}
    </div>
  );
}
