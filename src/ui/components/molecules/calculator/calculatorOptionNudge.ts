/**
 * @file whether an option still counts as missing during a nudge.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowViewModel,
  OptionViewModel,
} from "@/contracts/calculator/viewModels";

/**
 * True when the option does not satisfy a soft-required group check.
 *
 * @param input - Option, selection, and quantity state.
 * @returns Whether to show nudge error on this card.
 */
function isOptionMissingForNudge(input: {
  option: OptionViewModel;
  selected: boolean;
  quantityValues: Record<string, string>;
  answers: FlowAnswers;
}): boolean {
  if (!input.selected) {
    return true;
  }
  if (input.option.kind !== "quantity") {
    return false;
  }
  const parsed = Number.parseFloat(input.quantityValues[input.option.id] ?? "");
  if (Number.isFinite(parsed) && parsed > 0) {
    return false;
  }
  return (input.answers.quantities[input.option.id] ?? 0) <= 0;
}

/**
 * Nudge copy for one option, or undefined when the card should stay quiet.
 *
 * @param input - Option state plus whether this group is the active nudge.
 * @returns Error copy for the card.
 */
function nudgeErrorBg(input: {
  option: OptionViewModel;
  selected: boolean;
  quantityValues: Record<string, string>;
  answers: FlowAnswers;
  showNudge: boolean;
  nudgePromptBg?: string;
}): string | undefined {
  if (!input.showNudge || input.nudgePromptBg === undefined) {
    return undefined;
  }
  const missing = isOptionMissingForNudge(input);
  return missing ? input.nudgePromptBg : undefined;
}

type OptionGroup = FlowViewModel["steps"][number]["groups"][number];

/**
 * Selection and nudge copy for one option inside a group.
 *
 * @param input - Group answers and the option row.
 * @returns Selected flag and optional nudge message.
 */
export function optionCardNudge(input: {
  group: OptionGroup;
  option: OptionViewModel;
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  showNudge: boolean;
  nudgePromptBg?: string;
}): { selected: boolean; requiredErrorBg: string | undefined } {
  const selected = (input.answers.selected[input.group.id] ?? []).includes(
    input.option.id,
  );
  return {
    selected,
    requiredErrorBg: nudgeErrorBg({
      option: input.option,
      selected,
      quantityValues: input.quantityValues,
      answers: input.answers,
      showNudge: input.showNudge,
      ...(input.nudgePromptBg !== undefined
        ? { nudgePromptBg: input.nudgePromptBg }
        : {}),
    }),
  };
}
