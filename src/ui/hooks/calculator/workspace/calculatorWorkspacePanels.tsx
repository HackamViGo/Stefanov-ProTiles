/**
 * @file picker, step, and final columns inside the calculator workspace.
 */

import type { ReactElement, ReactNode } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import { buildOfferToggleLabels } from "@/contracts/calculator/offerToggleLabels";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowDefinition,
  GroupDefinition,
} from "@/contracts/calculator/flow";
import { isGroupSatisfied } from "@/contracts/calculator/stepGroupSatisfaction";
import { resolveCalculatorWorkspaceStepProgress } from "./resolveCalculatorWorkspaceStepProgress";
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

function resolveGroupNudgeUi(input: {
  group: GroupDefinition;
  step: FlowDefinition["steps"][number];
  answers: FlowAnswers;
  nudgeGroupId: string | undefined;
  nudgePromptBg: string | undefined;
  attemptedAdvance: boolean;
}): { showNudge: boolean; nudgePromptBg?: string } {
  if (
    input.nudgeGroupId === input.group.id &&
    input.nudgePromptBg !== undefined
  ) {
    return { showNudge: true, nudgePromptBg: input.nudgePromptBg };
  }
  if (
    input.attemptedAdvance &&
    input.step.requiredGroups.includes(input.group.id) &&
    !isGroupSatisfied(input.group, input.answers)
  ) {
    const hint = input.step.nextHintBg;
    return hint !== undefined
      ? { showNudge: true, nudgePromptBg: hint }
      : { showNudge: true };
  }
  return { showNudge: false };
}

/**
 * Renders the workspace column for the current screen.
 *
 * @param chrome - Shell state from the workspace hook.
 * @param props - Page copy used by the columns.
 * @returns Calculator step column with prompt, options, and navigation.
 */
export function calculatorWorkspacePanels(
  chrome: Chrome,
  props: CalculatorPageViewModel & { backLabelBg: string; nextLabelBg: string },
): ReactElement {
  const { flow, stepScreen, activeFlow } = chrome;
  const stepProgress = resolveCalculatorWorkspaceStepProgress(
    flow.flowDefinition,
    flow.answers,
    stepScreen?.step.index,
  );
  const showNudgeProps = (nudgePromptBg: string | undefined) =>
    nudgePromptBg !== undefined ? { nudgePromptBg } : {};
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
          onChooseAction={flow.chooseBranch}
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
            attemptedAdvance={flow.attemptedAdvance}
            {...(stepProgress !== undefined ? { stepProgress } : {})}
            onEscape={flow.triggerEscape}
            onBack={flow.back}
            onNext={flow.next}
          >
            {stepScreen.step.groups.map((group) => {
              const stepDef =
                flow.flowDefinition !== null
                  ? flow.flowDefinition.steps[stepScreen.step.index]
                  : undefined;
              const groupDef = stepDef?.groups.find(
                (entry) => entry.id === group.id,
              );
              const nudgeUi =
                stepDef !== undefined && groupDef !== undefined
                  ? resolveGroupNudgeUi({
                      group: groupDef,
                      step: stepDef,
                      answers: flow.answers,
                      nudgeGroupId: flow.nudgeGroupId,
                      nudgePromptBg: flow.nudgePromptBg,
                      attemptedAdvance: flow.attemptedAdvance,
                    })
                  : { showNudge: false as const };
              const nudgePromptBg = nudgeUi.nudgePromptBg;
              return (
                <OptionGroup
                  key={group.id}
                  group={group}
                  questionBg={stepScreen.step.questionBg}
                  showValidationError={nudgeUi.showNudge}
                >
                  <CalculatorChoiceCards
                    group={group}
                    step={stepScreen.step}
                    answers={flow.answers}
                    quantityValues={flow.quantityValues}
                    showNudge={nudgeUi.showNudge}
                    {...showNudgeProps(nudgePromptBg)}
                    onSelect={flow.select}
                  />
                  <CalculatorQuantityCards
                    group={group}
                    answers={flow.answers}
                    quantityValues={flow.quantityValues}
                    quantityErrorBg={props.copy.quantityErrorBg}
                    showNudge={nudgeUi.showNudge}
                    {...showNudgeProps(nudgePromptBg)}
                    onQuantityAction={flow.setQuantity}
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
          onRestartAction={flow.restart}
          onInquiryAction={chrome.handleInquiry}
          renderOfferAction={(
            estimate: EstimateViewModel,
            footer: ReactNode,
          ) => (
            <OfferPanel
              estimate={estimate}
              badgeLabels={props.displayLabels.badges}
              moreLinesSuffixBg={props.copy.offerMoreLinesSuffixBg}
              finalMode
              footerActions={footer}
              groupLayout="static"
              toggleLabels={buildOfferToggleLabels(
                props.copy.finalLayout,
                estimate.lines.filter((line) => line.group === "included")
                  .length,
                estimate.lines.filter((line) => line.group === "after").length,
              )}
            />
          )}
        />
      ) : null}
    </div>
  );
}
