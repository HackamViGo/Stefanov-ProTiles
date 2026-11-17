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

/** Shared nudge context for every option in one group. */
export type GroupNudgeContext = {
  /** Option group under evaluation. */
  group: OptionGroup;
  /** Current calculator answers. */
  answers: FlowAnswers;
  /** Quantity field values keyed by option id. */
  quantityValues: Record<string, string>;
  /** Whether required-field nudges should show. */
  showNudge: boolean;
  /** Optional prompt copy for the nudge. */
  nudgePromptBg?: string;
};

/**
 * Picks nudge fields from a card-list props bag.
 *
 * @param input - Group answers and optional nudge prompt.
 * @returns Context object shared by option mappers.
 */
export function toGroupNudgeContext(input: {
  group: OptionGroup;
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  showNudge: boolean;
  nudgePromptBg?: string;
}): GroupNudgeContext {
  const context: GroupNudgeContext = {
    group: input.group,
    answers: input.answers,
    quantityValues: input.quantityValues,
    showNudge: input.showNudge,
  };
  if (input.nudgePromptBg !== undefined) {
    context.nudgePromptBg = input.nudgePromptBg;
  }
  return context;
}

/**
 * Maps accepted group options through {@link optionCardNudge} once.
 *
 * @typeParam T - Mapped result type per option.
 * @param context - Group answers and nudge flags.
 * @param accept - Whether this option belongs in the current card list.
 * @param render - Builds one result from option + nudge state.
 * @returns Non-null mapped results in group order.
 */
export function mapNudgedGroupOptions<T>(
  context: GroupNudgeContext,
  accept: (option: OptionViewModel) => boolean,
  render: (
    option: OptionViewModel,
    nudge: { selected: boolean; requiredErrorBg: string | undefined },
  ) => T | null,
): T[] {
  const results: T[] = [];
  for (const option of context.group.options) {
    if (!accept(option)) {
      continue;
    }
    const nudge = optionCardNudge({ ...context, option });
    const node = render(option, nudge);
    if (node !== null) {
      results.push(node);
    }
  }
  return results;
}
