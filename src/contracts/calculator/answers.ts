/**
 * @file pure answer mutations for QuestionBoard (SPEC §4.1, §4.5).
 */

import {
  DEFAULT_QUANTITY_MAX,
  DEFAULT_QUANTITY_MIN,
  defaultQuantityStep,
} from "./branchSchema";
import type {
  BranchEscape,
  BranchGroup,
  BranchOption,
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "./types";

/**
 * Whether any watched quantity option is positive (SPEC C4.1-10).
 *
 * @param prompt - Step prompt definition.
 * @param answers - Draft answers for the step.
 * @returns True when at least one watched quantity is filled.
 */
export function promptTriggeredByQuantities(
  prompt: NonNullable<BranchStep["prompt"]>,
  answers: StepAnswers,
): boolean {
  return prompt.watch.some(
    (optionId) => (answers.quantities[optionId] ?? 0) > 0,
  );
}

function pruneStalePromptAnswer(
  prompt: BranchStep["prompt"],
  answers: StepAnswers,
): StepAnswers {
  const prompts = answers.prompts;
  if (
    prompt === undefined ||
    prompts === undefined ||
    prompts[prompt.id] === undefined
  ) {
    return answers;
  }
  if (promptTriggeredByQuantities(prompt, answers)) {
    return answers;
  }
  const nextPrompts = Object.fromEntries(
    Object.entries(prompts).filter(([key]) => key !== prompt.id),
  );
  return { ...answers, prompts: nextPrompts };
}

/**
 * Drops a step prompt answer when watched quantities are all empty (SPEC C4.1-10).
 *
 * @param step - Step that may carry a prompt.
 * @param answers - Draft answers for the step.
 * @returns Answers without stale prompt choices.
 */
export function prunePromptAnswers(
  step: BranchStep,
  answers: StepAnswers,
): StepAnswers {
  return pruneStalePromptAnswer(step.prompt, answers);
}

/**
 * Merges one draft step into committed answers for live summary or routing.
 *
 * @param input - Commits and optional draft step.
 * @returns Committed map including the draft step when present.
 */
export function mergeCommittedDraftAnswers(input: {
  committed: CommittedAnswers;
  draftStepId?: string;
  draft?: StepAnswers;
}): CommittedAnswers {
  if (input.draftStepId === undefined || input.draft === undefined) {
    return input.committed;
  }
  return { ...input.committed, [input.draftStepId]: input.draft };
}

/**
 * Whether a branch option carries a visitor-entered quantity.
 *
 * @param option - Branch option definition from JSON.
 * @returns True when the option renders a quantity field.
 */
export function isQuantityOption(option: BranchOption): boolean {
  return option.kind === "quantity";
}

function clearsGroupOptionIds(group: BranchGroup): string[] {
  return group.options
    .filter((option) => option.clearsGroup === true)
    .map((option) => option.id);
}

function quantityOptionIds(group: BranchGroup): string[] {
  return group.options.filter(isQuantityOption).map((option) => option.id);
}

function withoutQuantityKey(
  quantities: StepAnswers["quantities"],
  optionId: string,
): StepAnswers["quantities"] {
  return Object.fromEntries(
    Object.entries(quantities).filter(([key]) => key !== optionId),
  );
}

function omitGroupQuantities(
  group: BranchGroup,
  quantities: StepAnswers["quantities"],
  exceptOptionId?: string,
): StepAnswers["quantities"] {
  const drop = new Set(quantityOptionIds(group));
  const next: StepAnswers["quantities"] = {};
  for (const [key, value] of Object.entries(quantities)) {
    if (drop.has(key) && key !== exceptOptionId) {
      continue;
    }
    next[key] = value;
  }
  return next;
}

function omitGroupMeasures(
  group: BranchGroup,
  measures: StepAnswers["measures"],
  exceptOptionId?: string,
): StepAnswers["measures"] {
  const dropIds = new Set<string>();
  for (const option of group.options) {
    if (option.id === exceptOptionId || option.measureId === undefined) {
      continue;
    }
    dropIds.add(option.measureId);
  }
  if (dropIds.size === 0) {
    return measures;
  }
  return Object.fromEntries(
    Object.entries(measures).filter(([key]) => !dropIds.has(key)),
  );
}

function withoutEscapeId(answers: StepAnswers): StepAnswers {
  if (answers.escapeId === undefined) {
    return answers;
  }
  const rest = { ...answers };
  delete rest.escapeId;
  return rest;
}

function registerMeasure(
  measures: StepAnswers["measures"],
  option: BranchOption,
): StepAnswers["measures"] {
  if (option.measureId === undefined || option.measureValue === undefined) {
    return measures;
  }
  let value = option.measureValue;
  if (option.unit === "cm") {
    value /= 100;
  }
  return { ...measures, [option.measureId]: value };
}

function registerQuantityMeasure(
  measures: StepAnswers["measures"],
  option: BranchOption,
  value: number | undefined,
): StepAnswers["measures"] {
  if (option.measureId === undefined) {
    return measures;
  }
  if (value === undefined || value <= 0) {
    return dropOptionMeasure(measures, option);
  }
  let stored = value;
  if (option.unit === "cm") {
    stored /= 100;
  }
  return { ...measures, [option.measureId]: stored };
}

function dropOptionMeasure(
  measures: StepAnswers["measures"],
  option: BranchOption | undefined,
): StepAnswers["measures"] {
  const measureId = option?.measureId;
  if (measureId === undefined) {
    return measures;
  }
  return Object.fromEntries(
    Object.entries(measures).filter(([key]) => key !== measureId),
  );
}

function isQuantityFilled(value: number | undefined): boolean {
  return value !== undefined && value > 0;
}

function cleanQuantitySelections(
  groups: BranchGroup[],
  answers: StepAnswers,
  keepOptionId?: string,
): StepAnswers {
  let selected = { ...answers.selected };
  let changed = false;

  for (const group of groups) {
    const current = [...(selected[group.id] ?? [])];
    const kept = current.filter((optionId) => {
      if (optionId === keepOptionId) {
        return true;
      }
      const option = group.options.find((entry) => entry.id === optionId);
      if (option === undefined || !isQuantityOption(option)) {
        return true;
      }
      return isQuantityFilled(answers.quantities[optionId]);
    });
    if (kept.length !== current.length) {
      changed = true;
      selected = { ...selected, [group.id]: kept };
    }
  }

  return changed ? { ...answers, selected } : answers;
}

/** Drops prefill marks of options that no longer hold a quantity (SPEC C4.5-8). */
function pruneStalePrefilled(answers: StepAnswers): StepAnswers {
  const { prefilled, ...rest } = answers;
  if (prefilled === undefined) {
    return answers;
  }
  const kept = prefilled.filter((id) => answers.quantities[id] !== undefined);
  return kept.length === 0 ? rest : { ...rest, prefilled: kept };
}

function finalizeStepAnswers(
  input: { groups: BranchGroup[]; prompt?: BranchStep["prompt"] },
  answers: StepAnswers,
  keepOptionId?: string,
): StepAnswers {
  const cleaned = cleanQuantitySelections(input.groups, answers, keepOptionId);
  return pruneStalePromptAnswer(input.prompt, pruneStalePrefilled(cleaned));
}

/**
 * Applies clearsGroup before a normal exclusive/multiple pick.
 *
 * @param group - Target group definition.
 * @param optionId - clearsGroup option id.
 * @param prev - Previous step answers.
 * @returns Answers with group cleared and only the clears option selected.
 */
export function applyClearsGroup(
  group: BranchGroup,
  optionId: string,
  prev: StepAnswers,
): StepAnswers {
  return {
    ...withoutEscapeId(prev),
    selected: { ...prev.selected, [group.id]: [optionId] },
    quantities: omitGroupQuantities(group, prev.quantities),
    measures: omitGroupMeasures(group, prev.measures, optionId),
  };
}

/**
 * Finds the filled quantity card that a clicked quantity card must not replace
 * until its own value is committed (SPEC C4.5-6).
 */
function filledExclusiveHolderId(
  group: BranchGroup,
  option: BranchOption,
  current: string[],
  prev: StepAnswers,
): string | undefined {
  if (group.mode !== "exclusive" || !isQuantityOption(option)) {
    return undefined;
  }
  return current.find(
    (id) =>
      id !== option.id &&
      group.options.some(
        (entry) => entry.id === id && isQuantityOption(entry),
      ) &&
      isQuantityFilled(prev.quantities[id]),
  );
}

// C4.5-6: the clicked card is a candidate; the filled card keeps its value.
function candidateAnswers(
  group: BranchGroup,
  selectedIds: string[],
  prev: StepAnswers,
): StepAnswers {
  return {
    ...withoutEscapeId(prev),
    selected: { ...prev.selected, [group.id]: selectedIds },
  };
}

/**
 * Whether an option is an open candidate: selected without a positive value
 * while another quantity card of its exclusive group holds one (SPEC C4.5-6).
 *
 * @param group - Group definition.
 * @param answers - Draft answers for the step.
 * @param optionId - Option to test.
 * @returns True when the option is a pending candidate.
 */
function isOpenCandidate(
  group: BranchGroup,
  answers: StepAnswers,
  optionId: string,
): boolean {
  if (
    group.mode !== "exclusive" ||
    isQuantityFilled(answers.quantities[optionId])
  ) {
    return false;
  }
  return (answers.selected[group.id] ?? []).some(
    (id) => id !== optionId && isQuantityFilled(answers.quantities[id]),
  );
}

/**
 * Deselects one option and clears its value (SPEC C4.5-7, check square).
 *
 * @param input - Step, group, option and previous answers.
 * @returns Answers without the option, its quantity and its measure.
 */
export function deselectOption(input: {
  step: BranchStep;
  group: BranchGroup;
  option: BranchOption;
  prev: StepAnswers;
}): StepAnswers {
  const { step, group, option, prev } = input;
  return finalizeStepAnswers(
    { groups: step.groups, prompt: step.prompt },
    {
      ...withoutEscapeId(prev),
      selected: {
        ...prev.selected,
        [group.id]: (prev.selected[group.id] ?? []).filter(
          (id) => id !== option.id,
        ),
      },
      quantities: withoutQuantityKey(prev.quantities, option.id),
      measures: dropOptionMeasure(prev.measures, option),
    },
  );
}

/**
 * Resolves the starting field value of a quantity option (SPEC C4.5-8).
 *
 * @param option - Quantity option, possibly carrying `prefillFrom`.
 * @param measures - Cross-step measures by id.
 * @returns The positive measure value, or undefined when there is none.
 */
export function resolvePrefillQuantity(
  option: BranchOption,
  measures: Record<string, number>,
): number | undefined {
  if (option.prefillFrom === undefined) {
    return undefined;
  }
  const value = measures[option.prefillFrom];
  return value !== undefined && value > 0 ? value : undefined;
}

function withPrefilledQuantity(
  answers: StepAnswers,
  option: BranchOption,
  measures: Record<string, number>,
): StepAnswers {
  if (answers.quantities[option.id] !== undefined) {
    return answers;
  }
  const prefill = resolvePrefillQuantity(option, measures);
  if (prefill === undefined) {
    return answers;
  }
  return {
    ...answers,
    quantities: { ...answers.quantities, [option.id]: prefill },
    prefilled: [...(answers.prefilled ?? []), option.id],
  };
}

/**
 * Makes every unedited prefilled quantity follow its measure (SPEC C4.5-8).
 *
 * @param steps - Branch steps that define `prefillFrom`.
 * @param answersByStep - Answers keyed by step id.
 * @param measures - Cross-step measures by id.
 * @returns Answers with unedited prefilled values set to the current measure;
 *   the input when nothing changes. Edited values and missing measures stay.
 */
export function followPrefilledQuantities(
  steps: BranchStep[],
  answersByStep: CommittedAnswers,
  measures: Record<string, number>,
): CommittedAnswers {
  let result = answersByStep;
  for (const step of steps) {
    const answers = result[step.id];
    if (answers?.prefilled === undefined) {
      continue;
    }
    let quantities = answers.quantities;
    for (const option of step.groups.flatMap((group) => group.options)) {
      if (!answers.prefilled.includes(option.id)) {
        continue;
      }
      const value = resolvePrefillQuantity(option, measures);
      if (value !== undefined && quantities[option.id] !== value) {
        quantities = { ...quantities, [option.id]: value };
      }
    }
    if (quantities !== answers.quantities) {
      result = { ...result, [step.id]: { ...answers, quantities } };
    }
  }
  return result;
}

/**
 * Applies one option click for exclusive or multiple groups.
 *
 * @param input - Group, all step groups, option, previous answers and the cross-step measures that feed `prefillFrom` (`group.mode` drives behavior).
 * @returns Updated step answers.
 */
export function selectOption(input: {
  step: BranchStep;
  group: BranchGroup;
  option: BranchOption;
  prev: StepAnswers;
  measures: Record<string, number>;
}): StepAnswers {
  const { step, group, option, prev } = input;
  const finalizeInput = { groups: step.groups, prompt: step.prompt };

  if (option.clearsGroup === true) {
    return finalizeStepAnswers(
      finalizeInput,
      applyClearsGroup(group, option.id, prev),
    );
  }

  const clearsIds = new Set(clearsGroupOptionIds(group));
  const current = [...(prev.selected[group.id] ?? [])].filter(
    (id) => !clearsIds.has(id),
  );
  const holderId = filledExclusiveHolderId(group, option, current, prev);
  if (holderId !== undefined) {
    return finalizeStepAnswers(
      finalizeInput,
      candidateAnswers(group, [holderId, option.id], prev),
      option.id,
    );
  }

  let nextSelected: string[];
  let quantities = { ...prev.quantities };
  let measures = { ...prev.measures };
  if (group.mode === "exclusive") {
    const previousId = current[0];
    const previousOption = group.options.find(
      (entry) => entry.id === previousId,
    );
    nextSelected = [option.id];
    quantities = omitGroupQuantities(group, quantities, option.id);
    if (previousId !== undefined && previousId !== option.id) {
      measures = dropOptionMeasure(measures, previousOption);
    }
  } else if (current.includes(option.id)) {
    return deselectOption({ step, group, option, prev });
  } else {
    nextSelected = [...current, option.id];
  }

  const next = {
    ...withoutEscapeId(prev),
    selected: { ...prev.selected, [group.id]: nextSelected },
    quantities,
    measures: registerMeasure(measures, option),
  };
  return finalizeStepAnswers(
    finalizeInput,
    withPrefilledQuantity(next, option, input.measures),
    option.id,
  );
}

/**
 * Whether a candidate's text is not a positive valid value, so it must not
 * replace the old card (SPEC C4.5-6).
 *
 * @param group - Group definition.
 * @param option - Quantity option.
 * @param answers - Draft answers for the step.
 * @param raw - Field text.
 * @returns True for an open candidate whose text has a validation issue.
 */
export function isInvalidCandidateText(
  group: BranchGroup,
  option: BranchOption,
  answers: StepAnswers,
  raw: string,
): boolean {
  return (
    isOpenCandidate(group, answers, option.id) &&
    resolveQuantityInputIssue(raw, quantityLimitsForOption(option)) !==
      undefined
  );
}

/**
 * Maps parsed quantities to display strings for QuantityCard.
 *
 * @param answers - Draft answers for the active step.
 * @returns Option id to raw field value.
 */
export function quantityStringsFromAnswers(
  answers: StepAnswers,
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, amount] of Object.entries(answers.quantities)) {
    values[key] = String(amount);
  }
  return values;
}

/**
 * Applies pending quantity field text onto step answers (SPEC C4.2-3).
 *
 * @param step - Active step definition.
 * @param prev - Current draft answers.
 * @param quantityStrings - In-memory field strings keyed by option id.
 * @returns Draft with parsed strings merged into `quantities`.
 */
export function mergePendingQuantityStrings(
  step: BranchStep,
  prev: StepAnswers,
  quantityStrings: Record<string, string>,
): StepAnswers {
  let next = prev;
  for (const group of step.groups) {
    for (const option of group.options) {
      if (option.kind !== "quantity") {
        continue;
      }
      const selected = (next.selected[group.id] ?? []).includes(option.id);
      if (!selected) {
        continue;
      }
      if (!Object.hasOwn(quantityStrings, option.id)) {
        continue;
      }
      const raw = quantityStrings[option.id] ?? "";
      if (isInvalidCandidateText(group, option, next, raw)) {
        continue;
      }
      const parsed = parseQuantityInput(raw);
      const current = next.quantities[option.id];
      if (parsed === current) {
        continue;
      }
      if (parsed === undefined && current === undefined) {
        continue;
      }
      next = setQuantity({
        step,
        optionId: option.id,
        group,
        value: parsed,
        prev: next,
      });
    }
  }
  return next;
}

/**
 * Parses a quantity field string (SPEC C4.5-1).
 *
 * @param raw - Visitor input with comma or point separator.
 * @returns Parsed positive number, or undefined when empty, zero, negative, or garbage.
 */
export function parseQuantityInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return undefined;
  }
  const normalized = trimmed.replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) {
    return undefined;
  }
  return value;
}

/** Field-level quantity validation outcomes (SPEC C4.5-4). */
export type QuantityInputIssue =
  "empty" | "invalid" | "belowMin" | "aboveMax" | "offStep";

/**
 * Resolved min, max and step for one quantity option (SPEC C4.5-3).
 *
 * Parsed branch JSON supplies defaults via {@link branchGroupSchema}; the
 * QuestionBoard hook layer (#89) calls this before field validation.
 *
 * @param option - Quantity option after schema defaults.
 * @returns Limits for field validation.
 * @throws {Error} When the option is not a quantity option.
 */
export function quantityLimitsForOption(
  option: BranchOption,
): Pick<BranchGroup, "min" | "max" | "step"> {
  if (option.kind !== "quantity") {
    throw new Error("quantityLimitsForOption expects a quantity option");
  }
  const unitStep = defaultQuantityStep(option.unit);
  const step = option.step ?? unitStep;
  if (step === undefined) {
    throw new Error("quantity option missing unit for default step");
  }
  return {
    min: option.min ?? DEFAULT_QUANTITY_MIN,
    max: option.max ?? DEFAULT_QUANTITY_MAX,
    step,
  };
}

/**
 * Classifies raw quantity input for inline field errors (SPEC C4.5-4).
 *
 * @param raw - Visitor input.
 * @param limits - Group min, max and step after schema defaults.
 * @returns Issue code, or undefined when the value is acceptable.
 */
export function resolveQuantityInputIssue(
  raw: string,
  limits: Pick<BranchGroup, "min" | "max" | "step">,
): QuantityInputIssue | undefined {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return "empty";
  }
  const parsed = parseQuantityInput(raw);
  if (parsed === undefined) {
    const normalized = trimmed.replace(",", ".");
    const value = Number(normalized);
    if (!Number.isFinite(value)) {
      return "invalid";
    }
    if (value < 0) {
      return "invalid";
    }
    if (value === 0) {
      return "empty";
    }
    return "invalid";
  }
  const value = parsed;
  if (value < limits.min) {
    return "belowMin";
  }
  if (value > limits.max) {
    return "aboveMax";
  }
  const stepsFromMin = (value - limits.min) / limits.step;
  if (Math.abs(stepsFromMin - Math.round(stepsFromMin)) > 1e-9) {
    return "offStep";
  }
  return undefined;
}

/**
 * Stores a parsed quantity on a step (SPEC C4.5-4).
 *
 * @param input - Option id, parsed value and previous answers.
 * @returns Updated answers; undefined quantity removes the stored value.
 */
export function setQuantity(input: {
  step: BranchStep;
  optionId: string;
  group: BranchGroup;
  value: number | undefined;
  prev: StepAnswers;
}): StepAnswers {
  const baseQuantities =
    input.value === undefined
      ? withoutQuantityKey(input.prev.quantities, input.optionId)
      : {
          ...withoutQuantityKey(input.prev.quantities, input.optionId),
          [input.optionId]: input.value,
        };
  const quantities =
    input.group.mode === "exclusive" && input.value !== undefined
      ? omitGroupQuantities(input.group, baseQuantities, input.optionId)
      : baseQuantities;

  let selected = { ...input.prev.selected };
  if (input.value !== undefined) {
    if (input.group.mode === "exclusive") {
      selected = {
        ...selected,
        [input.group.id]: [input.optionId],
      };
    } else {
      const groupSelected = [...(selected[input.group.id] ?? [])];
      if (!groupSelected.includes(input.optionId)) {
        selected = {
          ...selected,
          [input.group.id]: [...groupSelected, input.optionId],
        };
      }
    }
  }

  const option = input.group.options.find(
    (entry) => entry.id === input.optionId,
  );
  const measures = registerQuantityMeasure(
    input.prev.measures,
    option ?? { id: input.optionId, kind: "quantity" },
    input.value,
  );

  // WHY: a typed value is an edit, so it no longer follows its measure (C4.5-8).
  const prefilled = input.prev.prefilled?.filter((id) => id !== input.optionId);
  const next = {
    ...withoutEscapeId(input.prev),
    prefilled,
    selected,
    quantities,
    measures,
  };
  return finalizeStepAnswers(
    { groups: input.step.groups, prompt: input.step.prompt },
    next,
    input.optionId,
  );
}

/**
 * Deselects one quantity option when blur leaves empty, zero or invalid input (SPEC C4.5-5).
 *
 * QuestionBoard hooks call this from a functional `setDraft(prev => …)` so delayed blur
 * timers stay idempotent.
 *
 * @param input - Step, group, option, raw field value and previous answers.
 * @returns Updated answers with the option removed when the value is not a valid quantity.
 */
export function deselectQuantityOptionOnBlur(input: {
  step: BranchStep;
  group: BranchGroup;
  option: BranchOption;
  raw: string;
  prev: StepAnswers;
}): StepAnswers {
  const groupSelectedIds = input.prev.selected[input.group.id] ?? [];
  if (!groupSelectedIds.includes(input.option.id)) {
    return input.prev;
  }
  const limits = quantityLimitsForOption(input.option);
  const issue = resolveQuantityInputIssue(input.raw, limits);
  const parsed = parseQuantityInput(input.raw);
  if (parsed !== undefined && issue === undefined) {
    return input.prev;
  }
  const groupSelected = (input.prev.selected[input.group.id] ?? []).filter(
    (id) => id !== input.option.id,
  );
  const selected = {
    ...input.prev.selected,
    [input.group.id]: groupSelected,
  };
  const quantities = withoutQuantityKey(input.prev.quantities, input.option.id);
  const measures = dropOptionMeasure(input.prev.measures, input.option);
  const next = {
    ...withoutEscapeId(input.prev),
    selected,
    quantities,
    measures,
  };
  return finalizeStepAnswers(
    { groups: input.step.groups, prompt: input.step.prompt },
    next,
  );
}

/**
 * Stores a prompt answer on the draft step (SPEC C4.1-10).
 *
 * QuestionBoard hooks (#89) call this when the debris dialog closes.
 *
 * @param input - Prompt id, choice and previous answers.
 * @returns Answers with `prompts` updated.
 */
export function setPromptAnswer(input: {
  promptId: string;
  choice: "yes" | "no";
  prev: StepAnswers;
}): StepAnswers {
  return {
    ...input.prev,
    prompts: { ...input.prev.prompts, [input.promptId]: input.choice },
  };
}

/**
 * Drops empty quantity selections from every group on the step (SPEC C4.5-4).
 *
 * @param step - Step definition with groups.
 * @param answers - Answers to sanitise.
 * @param keepOptionId - Option being edited; kept selected even when empty.
 * @returns Sanitised answers.
 */
export function cleanQuantities(
  step: BranchStep,
  answers: StepAnswers,
  keepOptionId?: string,
): StepAnswers {
  return cleanQuantitySelections(step.groups, answers, keepOptionId);
}

/**
 * Records an escape pick on the step (SPEC C4.1-3).
 *
 * @param escape - Escape definition from the step.
 * @param prev - Previous answers.
 * @returns Answers with escape id set; prior picks and quantities unchanged.
 */
export function applyEscape(
  escape: BranchEscape,
  prev: StepAnswers,
): StepAnswers {
  if (prev.escapeId === escape.id) {
    return prev;
  }
  return {
    ...prev,
    escapeId: escape.id,
  };
}
