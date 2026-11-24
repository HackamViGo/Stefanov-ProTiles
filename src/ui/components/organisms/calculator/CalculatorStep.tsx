/**
 * @file calculator Step input organism.
 */
"use client";

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import { useCalculatorInputSession } from "@/ui/hooks/calculator/session/calculatorSessionContext";
import { resolveGroupNudgeUi } from "@/ui/hooks/calculator/workspace/resolveGroupNudgeUi";
import { isCalculatorRadioGroup } from "@/ui/hooks/calculator/workspace/useCalculatorRadioGroupKeyboard";
import { CalculatorCategoryPicker } from "../../molecules/calculator/CalculatorCategoryPicker";
import { CalculatorChoiceCards } from "../../molecules/calculator/CalculatorOptionCard";
import { CalculatorQuantityCards } from "../../molecules/calculator/QuantityCard";
import { CalculatorStepCard } from "../../molecules/calculator/CalculatorStepCard";
import { OptionGroup } from "../../molecules/calculator/OptionGroup";

type StepGroupsProps = {
  /** Groups visible on the active Step. */
  groups: FlowViewModel["steps"][number]["groups"];
  /** Active Step view model. */
  step: FlowViewModel["steps"][number];
  /** Parsed definition for the active Step. */
  stepDefinition: FlowDefinition["steps"][number] | undefined;
  /** Current answer snapshot. */
  answers: FlowAnswers;
  /** Current quantity input strings. */
  quantityValues: Record<string, string>;
  /** Validation copy for quantity fields. */
  quantityErrorBg: string;
  /** Active nudge group. */
  nudgeGroupId: string | undefined;
  /** Active nudge copy. */
  nudgePromptBg: string | undefined;
  /** Whether the user attempted to advance. */
  attemptedAdvance: boolean;
  /** Selects one option. */
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
  /** Updates one quantity. */
  onQuantityAction: (optionId: string, value: string | null) => void;
};

function nudgeCopyProps(nudgePromptBg: string | undefined): {
  nudgePromptBg?: string;
} {
  return nudgePromptBg !== undefined ? { nudgePromptBg } : {};
}

function StepGroups(props: StepGroupsProps): ReactElement {
  return (
    <>
      {props.groups.map((group) => {
        const groupDefinition = props.stepDefinition?.groups.find(
          (entry) => entry.id === group.id,
        );
        const nudgeUi: ReturnType<typeof resolveGroupNudgeUi> =
          props.stepDefinition !== undefined && groupDefinition !== undefined
            ? resolveGroupNudgeUi({
                group: groupDefinition,
                step: props.stepDefinition,
                answers: props.answers,
                nudgeGroupId: props.nudgeGroupId,
                nudgePromptBg: props.nudgePromptBg,
                attemptedAdvance: props.attemptedAdvance,
              })
            : { showNudge: false as const };
        return (
          <OptionGroup
            key={group.id}
            group={group}
            questionBg={props.step.questionBg}
            radioGroup={isCalculatorRadioGroup(group, props.step)}
            showValidationError={nudgeUi.showNudge}
          >
            <CalculatorChoiceCards
              group={group}
              step={props.step}
              answers={props.answers}
              quantityValues={props.quantityValues}
              showNudge={nudgeUi.showNudge}
              {...nudgeCopyProps(nudgeUi.nudgePromptBg)}
              onSelect={props.onSelect}
            />
            <CalculatorQuantityCards
              group={group}
              answers={props.answers}
              quantityValues={props.quantityValues}
              quantityErrorBg={props.quantityErrorBg}
              showNudge={nudgeUi.showNudge}
              {...nudgeCopyProps(nudgeUi.nudgePromptBg)}
              onQuantityAction={props.onQuantityAction}
            />
          </OptionGroup>
        );
      })}
    </>
  );
}

/**
 * Renders branch selection and the active calculator Step.
 *
 * @returns The calculator input organism or null outside a question Step.
 */
export function CalculatorStep(): ReactElement | null {
  const session = useCalculatorInputSession();
  const { flow, stepScreen } = session;
  if (flow.branchId === null) {
    return (
      <CalculatorCategoryPicker
        copy={session.copy}
        onChooseAction={flow.chooseBranch}
      />
    );
  }
  if (stepScreen === null) {
    return null;
  }
  const stepDefinition = flow.flowDefinition?.steps[stepScreen.step.index];
  return (
    <CalculatorStepCard
      flow={stepScreen.flow}
      step={stepScreen.step}
      answers={flow.answers}
      backLabelBg={session.copy.backLabelBg}
      nextLabelBg={session.copy.nextLabelBg}
      canGoBack={session.canGoBack}
      canGoNext={flow.canGoNext}
      attemptedAdvance={flow.attemptedAdvance}
      {...(session.stepProgress !== undefined
        ? { stepProgress: session.stepProgress }
        : {})}
      onEscape={flow.triggerEscape}
      onBack={flow.back}
      onNext={flow.next}
    >
      <StepGroups
        groups={stepScreen.step.groups}
        step={stepScreen.step}
        stepDefinition={stepDefinition}
        answers={flow.answers}
        quantityValues={flow.quantityValues}
        quantityErrorBg={session.copy.quantityErrorBg}
        nudgeGroupId={flow.nudgeGroupId}
        nudgePromptBg={flow.nudgePromptBg}
        attemptedAdvance={flow.attemptedAdvance}
        onSelect={flow.select}
        onQuantityAction={flow.setQuantity}
      />
    </CalculatorStepCard>
  );
}
