/**
 * @file picker, step, and final columns inside the calculator workspace.
 */

import type { ReactElement, ReactNode } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";
import { CalculatorCategoryPicker } from "@/ui/components/molecules/calculator/CalculatorCategoryPicker";
import { CalculatorChoiceCards } from "@/ui/components/molecules/calculator/CalculatorOptionCard";
import { CalculatorQuantityCards } from "@/ui/components/molecules/calculator/QuantityCard";
import { CalculatorStep } from "@/ui/components/molecules/calculator/CalculatorStep";
import { CalculatorWorkspaceFinal } from "@/ui/components/molecules/calculator/calculatorWorkspaceFinal";
import { OfferPanel } from "@/ui/components/molecules/calculator/OfferPanel";
import { OptionGroup } from "@/ui/components/molecules/calculator/OptionGroup";
import type { useCalculatorWorkspaceChrome } from "./useCalculatorWorkspaceChrome";

type Chrome = ReturnType<typeof useCalculatorWorkspaceChrome>;

/**
 * Renders the workspace column for the current screen.
 *
 * @param chrome - Shell state from the workspace hook.
 * @param props - Page copy used by the columns.
 * @returns The workspace column.
 */
export function calculatorWorkspacePanels(
  chrome: Chrome,
  props: CalculatorPageViewModel & { backLabelBg: string; nextLabelBg: string },
): ReactElement {
  const { flow, stepScreen, activeFlow } = chrome;
  const showNudgeProps = (showNudge: boolean) =>
    showNudge && flow.nudgePromptBg !== undefined
      ? { nudgePromptBg: flow.nudgePromptBg }
      : {};
  return (
    <div
      id="calculator-workspace"
      className={`calculator-workspace container-content${stepScreen !== null ? "calculator-workspace--step" : ""}`}
    >
      <div
        id="calculator-step-live"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      />
      {activeFlow?.titleBg !== undefined ? (
        <h1 className="sr-only">{activeFlow.titleBg}</h1>
      ) : null}
      {flow.branchId === null ? (
        <CalculatorCategoryPicker
          copy={props.copy}
          onChoose={flow.chooseBranch}
        />
      ) : null}
      {stepScreen !== null ? (
        <div className="calculator-layout">
          <CalculatorStep
            flow={stepScreen.flow}
            step={stepScreen.step}
            answers={flow.answers}
            backLabelBg={props.backLabelBg}
            nextLabelBg={props.nextLabelBg}
            canGoBack={flow.stepIndex > 0 || flow.branchId !== null}
            canGoNext={flow.canGoNext}
            onEscape={flow.triggerEscape}
            onBack={flow.back}
            onNext={flow.next}
            offerShortcutLabelBg={props.copy.offerShortcutLabelBg}
            onOfferShortcut={chrome.jumpToOffer}
          >
            {stepScreen.step.groups.map((group) => {
              const showNudge = flow.nudgeGroupId === group.id;
              return (
                <OptionGroup
                  key={group.id}
                  group={group}
                  questionBg={stepScreen.step.questionBg}
                >
                  <CalculatorChoiceCards
                    group={group}
                    step={stepScreen.step}
                    answers={flow.answers}
                    quantityValues={flow.quantityValues}
                    showNudge={showNudge}
                    {...showNudgeProps(showNudge)}
                    onSelect={flow.select}
                  />
                  <CalculatorQuantityCards
                    group={group}
                    answers={flow.answers}
                    quantityValues={flow.quantityValues}
                    quantityErrorBg={props.copy.quantityErrorBg}
                    showNudge={showNudge}
                    {...showNudgeProps(showNudge)}
                    onQuantity={flow.setQuantity}
                  />
                </OptionGroup>
              );
            })}
          </CalculatorStep>
          <OfferPanel
            estimate={flow.estimate}
            badgeLabels={props.displayLabels.badges}
            moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
          />
        </div>
      ) : null}
      {activeFlow !== null && flow.isFinal && flow.flowDefinition !== null ? (
        <CalculatorWorkspaceFinal
          flow={activeFlow}
          flowDefinition={flow.flowDefinition}
          answers={flow.answers}
          estimate={flow.estimate}
          moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
          finalChannels={props.copy.finalChannels}
          contactPhone={props.contactPhone}
          onRestart={flow.restart}
          onInquiry={chrome.handleInquiry}
          renderOffer={(estimate: EstimateViewModel, footer: ReactNode) => (
            <OfferPanel
              estimate={estimate}
              badgeLabels={props.displayLabels.badges}
              moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
              finalMode
              footerActions={footer}
            />
          )}
        />
      ) : null}
    </div>
  );
}
