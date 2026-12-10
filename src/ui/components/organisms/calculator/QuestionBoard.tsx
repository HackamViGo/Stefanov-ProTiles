/**
 * @file presentational step column for the branch wizard (SPEC C4.1).
 */
"use client";

import type { KeyboardEvent, ReactElement } from "react";
import {
  nextRadioTargetIndex,
  questionBoardProgressAnnounce,
  type QuestionBoardSlice,
} from "@/contracts/calculator/questionBoardViewModel";
import { useQuestionBoardStepA11y } from "@/ui/hooks/calculator/questionBoard/useQuestionBoardStepA11y";
import { Button } from "../../atoms/Button";
import { StepTitle } from "../../atoms/StepTitle";
import { DecisionDialog } from "../../molecules/DecisionDialog";
import { ProgressBar } from "../../molecules/ProgressBar";
import { QuantityCard } from "../../molecules/QuantityCard";

type MappedGroup = QuestionBoardSlice["groups"][number];

const RADIO_SELECTOR = 'button[role="radio"]';

function handleRadioGroupKeyDown(event: KeyboardEvent<HTMLElement>): void {
  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(RADIO_SELECTOR),
  );
  const currentIndex = radios.indexOf(
    document.activeElement as HTMLButtonElement,
  );
  if (currentIndex < 0) {
    return;
  }
  const nextIndex = nextRadioTargetIndex(
    event.key,
    currentIndex,
    radios.length,
  );
  if (nextIndex === null) {
    return;
  }
  event.preventDefault();
  const nextRadio = radios[nextIndex];
  nextRadio?.focus();
  nextRadio?.click();
}

/** Presentational props for QuestionBoard from {@link buildQuestionBoardSlice}. */
export type QuestionBoardProps = QuestionBoardSlice;

type MappedOption = MappedGroup["options"][number];

function optionCopyProps(option: MappedOption) {
  return {
    ...(option.description !== undefined
      ? { description: option.description }
      : {}),
    ...(option.priceHint !== undefined ? { priceHint: option.priceHint } : {}),
    ...(option.badgeVariant !== undefined && option.badgeLabel !== undefined
      ? { badgeVariant: option.badgeVariant, badgeLabel: option.badgeLabel }
      : {}),
  };
}

function optionHandlerProps(option: MappedOption) {
  const group = option.branchGroup;
  const branchOption = option.branchOption;
  if (group === undefined || branchOption === undefined) {
    return {};
  }
  return {
    branchGroup: group,
    branchOption,
    onSelect: option.onSelect,
    onDeselect: option.onDeselect,
    onQuantityChange: option.onQuantityChange,
    onQuantityBlurClear: option.onQuantityBlurClear,
    onQuantityBlurCommit: option.onQuantityBlurCommit,
  };
}

function optionQuantityProps(option: MappedOption) {
  if (option.quantityValue === undefined) {
    return {};
  }
  return {
    quantityValue: option.quantityValue,
    ...(option.unitLabel !== undefined ? { unitLabel: option.unitLabel } : {}),
    ...(option.quantityInvalid ? { quantityInvalid: true } : {}),
    ...(option.invalidMessage !== undefined
      ? { invalidQuantityMessage: option.invalidMessage }
      : {}),
  };
}

function QuestionBoardOption(props: { option: MappedOption }): ReactElement {
  const { option } = props;
  return (
    <QuantityCard
      title={option.title}
      {...optionCopyProps(option)}
      mode={option.mode}
      selected={option.selected}
      {...optionHandlerProps(option)}
      {...(option.radioTabIndex !== undefined
        ? { tabIndex: option.radioTabIndex }
        : {})}
      {...optionQuantityProps(option)}
    />
  );
}

function QuestionBoardGroup(props: {
  group: MappedGroup;
  questionBg: string;
}): ReactElement {
  const legend =
    props.group.titleBg !== undefined ? (
      <legend className="calculator-group__title">{props.group.titleBg}</legend>
    ) : (
      <legend className="sr-only">{props.questionBg}</legend>
    );
  const groupClass = props.group.showError
    ? "calculator-group calculator-group--error"
    : "calculator-group";
  return (
    <fieldset className={groupClass}>
      {legend}
      {props.group.helperText !== undefined ? (
        <p
          className={
            props.group.showError
              ? "calculator-step__nav-hint calculator-step__nav-hint--error"
              : "calculator-step__nav-hint"
          }
        >
          {props.group.helperText}
        </p>
      ) : null}
      <div
        className="calculator-options"
        {...(props.group.radioGroup
          ? {
              role: "radiogroup",
              "aria-label": props.group.titleBg ?? props.questionBg,
              onKeyDown: handleRadioGroupKeyDown,
            }
          : {})}
      >
        {props.group.options.map((option) => (
          <QuestionBoardOption key={option.id} option={option} />
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Renders the active step groups and navigation chrome.
 *
 * @param props - Slice from useQuestionBoard.
 * @returns Step column markup, or null when hidden.
 */
export function QuestionBoard(props: QuestionBoardProps): ReactElement | null {
  const announce = questionBoardProgressAnnounce(props);
  const { stepRef, liveRef } = useQuestionBoardStepA11y({
    progressCurrent: props.progress.current,
    questionBg: props.questionBg,
    announce,
  });
  if (!props.show) {
    return null;
  }

  return (
    <section ref={stepRef} className="calculator-step" aria-label={announce}>
      <span ref={liveRef} className="sr-only" aria-live="polite" />
      <ProgressBar
        current={props.progress.current}
        total={props.progress.total}
      />
      <StepTitle tabIndex={-1}>{props.questionBg}</StepTitle>
      {props.hintBg !== undefined ? (
        <p className="calculator-step__hint">{props.hintBg}</p>
      ) : null}
      {props.groups.map((group) => (
        <QuestionBoardGroup
          key={group.id}
          group={group}
          questionBg={props.questionBg}
        />
      ))}
      {props.escape !== undefined ? (
        <Button variant="text" type="button" onClick={props.onEscape}>
          {props.escape.labelBg}
        </Button>
      ) : null}
      <div className="calculator-step__nav">
        <Button variant="secondary" type="button" onClick={props.onBack}>
          {props.backLabel}
        </Button>
        {props.showNext ? (
          <Button variant="primary" type="button" onClick={props.onContinue}>
            {props.nextLabel}
          </Button>
        ) : null}
      </div>
      {props.promptDialog.open ? (
        <DecisionDialog
          open
          title={props.promptDialog.title}
          body={props.promptDialog.body}
          confirmLabel={props.promptDialog.confirmLabel}
          cancelLabel={props.promptDialog.cancelLabel}
          onConfirm={props.promptDialog.onConfirm}
          onCancel={props.promptDialog.onCancel}
          onDismiss={props.promptDialog.onDismiss}
        />
      ) : null}
    </section>
  );
}
