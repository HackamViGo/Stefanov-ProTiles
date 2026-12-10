/**
 * @file QuestionBoard workspace and presentational view models.
 */

import { isGroupSatisfied } from "./advance";
import { quantityLimitsForOption, resolveQuantityInputIssue } from "./answers";
import type { CatalogIndex } from "./catalog";
import type { StairsPricingRules } from "../pricing/catalogSchema";
import { fillBranchPlaceholders } from "./catalog";
import type { QuestionBoardScreen } from "./flow";
import type { CalculatorStorageAdapter } from "./persistence";
import type { SummaryViewModel } from "./summary";
import type { PricingBadgeVariant } from "../pricing/resolveBadge";
import type { PricingDisplayLabels } from "../pricing/displayLabelsSchema";
import type {
  BranchDocument,
  BranchGroup,
  BranchOption,
  BranchStep,
  StepAnswers,
} from "./types";

/** Enriched step view passed from loaders into useQuestionBoard. */
export type QuestionBoardWorkspaceStep = {
  /** Step id from branch JSON. */
  id: string;
  /** Step question headline. */
  questionBg: string;
  /** Optional helper under the question. */
  hintBg?: string;
  /** Auto or manual advance mode. */
  advance: BranchStep["advance"];
  /** Option groups for this step. */
  groups: Array<{
    id: string;
    titleBg?: string;
    mode: BranchGroup["mode"];
    options: Array<{
      id: string;
      kind: BranchOption["kind"];
      title: string;
      description?: string;
      priceHint?: string;
      badgeVariant?: PricingBadgeVariant;
      badgeLabel?: string;
      unitLabel?: string;
    }>;
  }>;
};

/** Branch workspace model from {@link buildBranchWorkspaceModel}. */
export type BranchWorkspaceModel = {
  /** Enriched steps in branch order. */
  steps: QuestionBoardWorkspaceStep[];
};

/** Props for {@link useQuestionBoard} from BranchTemplate loaders. */
export type UseQuestionBoardProps = {
  /** Parsed branch document from `loadCalculatorBranchPage`. */
  branch: BranchDocument;
  /** Enriched step list from the branch workspace model. */
  workspace: BranchWorkspaceModel;
  /** Shared tariff catalog index. */
  catalogIndex: CatalogIndex;
  /** Stair pricing rules when the tariff defines them (SPEC C8-8). */
  stairsRules?: StairsPricingRules;
  /** Pricing display labels for summary rows. */
  labels: PricingDisplayLabels;
  /** Active catalog tariff version for persistence. */
  tariffVersion: string;
  /** Navigates back to the calculator hub. */
  navigateToHub: () => void;
  /** Opens the contacts page after Hook hand-off. */
  navigateToContacts: () => void;
};

/** Props slice passed from `useQuestionBoard` into SummaryBoard. */
export type SummaryBoardHookInput = {
  /** Active branch document. */
  branch: BranchDocument;
  /** Live or final summary view model. */
  summary: SummaryViewModel;
  /** Step or final screen. */
  screen: QuestionBoardScreen;
  /** Injected storage for restart and Hook writes. */
  storage: CalculatorStorageAdapter;
  /** Catalog tariff version on progress keys. */
  tariffVersion: string;
  /** Hub navigation for restart. */
  navigateToHub: () => void;
  /** Contacts navigation for The Hook. */
  navigateToContacts: () => void;
  /** Clears branch progress before hub navigation. */
  onRestart: () => void;
};

type WorkspaceGroup = QuestionBoardWorkspaceStep["groups"][number];
type WorkspaceOption = WorkspaceGroup["options"][number];

type GroupHandlers = {
  onSelect: (group: BranchGroup, option: BranchOption) => void;
  onDeselect: (group: BranchGroup, option: BranchOption) => void;
  onQuantityChange: (
    group: BranchGroup,
    option: BranchOption,
    raw: string,
  ) => void;
  onQuantityBlurClear: (
    group: BranchGroup,
    option: BranchOption,
    raw: string,
  ) => void;
  onQuantityBlurCommit: (
    group: BranchGroup,
    option: BranchOption,
    raw: string,
  ) => void;
};

function formatQuantityError(template: string, option: BranchOption): string {
  const limits = quantityLimitsForOption(option);
  return fillBranchPlaceholders(template, {
    min: limits.min,
    max: limits.max,
  });
}

function quantityInvalidMessage(input: {
  branch: BranchDocument;
  option: BranchOption;
  quantityValue: string;
}): string | undefined {
  const issue = resolveQuantityInputIssue(
    input.quantityValue,
    quantityLimitsForOption(input.option),
  );
  if (
    issue === undefined ||
    issue === "empty" ||
    input.quantityValue.trim() === ""
  ) {
    return undefined;
  }
  return formatQuantityError(input.branch.quantityErrorBg, input.option);
}

function optionInteractionHandlers(
  def: BranchGroup,
  optionDef: BranchOption,
  handlers: GroupHandlers,
) {
  return {
    branchGroup: def,
    branchOption: optionDef,
    onSelect: handlers.onSelect,
    onDeselect: handlers.onDeselect,
    onQuantityChange: handlers.onQuantityChange,
    onQuantityBlurClear: handlers.onQuantityBlurClear,
    onQuantityBlurCommit: handlers.onQuantityBlurCommit,
  };
}

function mappedQuantityFields(input: {
  branch: BranchDocument;
  option: WorkspaceOption;
  optionDef: BranchOption | undefined;
  draft: StepAnswers;
  quantityStrings: Record<string, string>;
}) {
  if (input.option.kind !== "quantity" || input.optionDef === undefined) {
    return {
      quantityValue: undefined,
      quantityInvalid: false,
      invalidMessage: undefined,
    };
  }
  const committedQty = input.draft.quantities[input.option.id];
  const quantityValue =
    input.quantityStrings[input.option.id] ??
    (committedQty !== undefined ? String(committedQty) : "");
  const invalidMessage = quantityInvalidMessage({
    branch: input.branch,
    option: input.optionDef,
    quantityValue,
  });
  return {
    quantityValue,
    quantityInvalid: invalidMessage !== undefined,
    invalidMessage,
  };
}

function mapQuestionBoardOption(input: {
  group: WorkspaceGroup;
  option: WorkspaceOption;
  optionIndex: number;
  def: BranchGroup | undefined;
  branch: BranchDocument;
  draft: StepAnswers;
  quantityStrings: Record<string, string>;
  handlers: GroupHandlers;
  radioGroup: boolean;
  radioSelectedIndex: number;
  radioOptionCount: number;
}) {
  const { group, option, def } = input;
  const optionDef = def?.options.find((entry) => entry.id === option.id);
  const selected = (input.draft.selected[group.id] ?? []).includes(option.id);
  const quantityFields = mappedQuantityFields({
    branch: input.branch,
    option,
    optionDef,
    draft: input.draft,
    quantityStrings: input.quantityStrings,
  });
  const interaction =
    def !== undefined && optionDef !== undefined
      ? optionInteractionHandlers(def, optionDef, input.handlers)
      : {
          branchGroup: undefined as BranchGroup | undefined,
          branchOption: undefined as BranchOption | undefined,
          onSelect: () => {},
          onDeselect: () => {},
          onQuantityChange: () => {},
          onQuantityBlurClear: () => {},
          onQuantityBlurCommit: () => {},
        };
  return {
    ...option,
    mode: group.mode === "exclusive" ? ("radio" as const) : ("toggle" as const),
    selected,
    ...(input.radioGroup
      ? {
          radioTabIndex: radioOptionTabIndex(
            input.optionIndex,
            input.radioSelectedIndex,
            input.radioOptionCount,
          ),
        }
      : {}),
    ...quantityFields,
    ...interaction,
  };
}

function activeGroupNudge(
  step: BranchStep | undefined,
  groupId: string,
  activeNudgeGroupId: string | undefined,
) {
  if (activeNudgeGroupId !== groupId) {
    return undefined;
  }
  return step?.nudgeGroups?.find((entry) => entry.groupId === groupId);
}

function isRadioGroup(
  group: WorkspaceGroup,
  step: BranchStep | undefined,
): boolean {
  return (
    group.mode === "exclusive" &&
    (step?.advance !== "auto" ||
      group.options.some((option) => option.kind === "quantity"))
  );
}

function mapQuestionBoardGroup(input: {
  group: WorkspaceGroup;
  step: BranchStep | undefined;
  branch: BranchDocument;
  draft: StepAnswers;
  quantityStrings: Record<string, string>;
  attemptedAdvance: boolean;
  activeNudgeGroupId: string | undefined;
  handlers: GroupHandlers;
}) {
  const def = input.step?.groups.find((entry) => entry.id === input.group.id);
  const required = input.step?.requiredGroups.includes(input.group.id) === true;
  const showError =
    input.attemptedAdvance &&
    required &&
    def !== undefined &&
    !isGroupSatisfied(def, input.draft);
  const nudge = activeGroupNudge(
    input.step,
    input.group.id,
    input.activeNudgeGroupId,
  );
  const radioGroup = isRadioGroup(input.group, input.step);
  const radioSelectedIndex = radioGroup
    ? input.group.options.findIndex((entry) =>
        (input.draft.selected[input.group.id] ?? []).includes(entry.id),
      )
    : -1;
  const radioOptionCount = input.group.options.length;
  return {
    ...input.group,
    showError,
    radioGroup,
    helperText: showError ? input.branch.chooseToContinueBg : nudge?.promptBg,
    options: input.group.options.map((option, optionIndex) =>
      mapQuestionBoardOption({
        group: input.group,
        option,
        optionIndex,
        def,
        branch: input.branch,
        draft: input.draft,
        quantityStrings: input.quantityStrings,
        handlers: input.handlers,
        radioGroup,
        radioSelectedIndex,
        radioOptionCount,
      }),
    ),
  };
}

/** Presentational props for the QuestionBoard organism. */
export type QuestionBoardSlice = ReturnType<typeof buildQuestionBoardSlice>;

function buildPromptDialog(
  openPrompt: BranchStep["prompt"] | null,
  onConfirm: () => void,
  onCancel: () => void,
  onDismiss: () => void,
) {
  if (openPrompt == null) {
    return { open: false as const };
  }
  return {
    open: true as const,
    title: openPrompt.titleBg,
    body: openPrompt.bodyBg,
    confirmLabel: openPrompt.yesBg,
    cancelLabel: openPrompt.noBg,
    onConfirm,
    onCancel,
    onDismiss,
  };
}

type BuildSliceInput = {
  branch: BranchDocument;
  workspaceStep: QuestionBoardWorkspaceStep | undefined;
  step: BranchStep | undefined;
  visibleStepCount: number;
  stepIndex: number;
  draft: StepAnswers;
  quantityStrings: Record<string, string>;
  attemptedAdvance: boolean;
  activeNudgeGroupId: string | undefined;
  openPrompt: BranchStep["prompt"] | null;
  showStep: boolean;
} & GroupHandlers & {
    onEscape: () => void;
    onBack: () => void;
    onContinue: () => void;
    onPromptConfirm: () => void;
    onPromptCancel: () => void;
    onPromptDismiss?: () => void;
  };

function mappedGroups(input: BuildSliceInput) {
  const ws = input.workspaceStep;
  const handlers = {
    onSelect: input.onSelect,
    onDeselect: input.onDeselect,
    onQuantityChange: input.onQuantityChange,
    onQuantityBlurClear: input.onQuantityBlurClear,
    onQuantityBlurCommit: input.onQuantityBlurCommit,
  };
  return (
    ws?.groups.map((group) =>
      mapQuestionBoardGroup({
        group,
        step: input.step,
        branch: input.branch,
        draft: input.draft,
        quantityStrings: input.quantityStrings,
        attemptedAdvance: input.attemptedAdvance,
        activeNudgeGroupId: input.activeNudgeGroupId,
        handlers,
      }),
    ) ?? []
  );
}

/**
 * Builds presentational props for QuestionBoard.
 *
 * @param input - Active step state and handlers.
 * @returns QuestionBoard props slice.
 */
export function buildQuestionBoardSlice(input: BuildSliceInput) {
  const step = input.step;
  const ws = input.workspaceStep;
  return {
    show: input.showStep && ws !== undefined && step !== undefined,
    progress: {
      current: input.stepIndex + 1,
      total: input.visibleStepCount,
      announceTemplate: input.branch.stepProgressAnnounceBg,
    },
    questionBg: ws?.questionBg ?? "",
    hintBg: ws?.hintBg,
    groups: mappedGroups(input),
    escape: step?.escape,
    showNext: step?.advance === "manual",
    backLabel: input.branch.backLabelBg,
    nextLabel: input.branch.nextLabelBg,
    onEscape: input.onEscape,
    onBack: input.onBack,
    onContinue: input.onContinue,
    promptDialog: buildPromptDialog(
      input.openPrompt,
      input.onPromptConfirm,
      input.onPromptCancel,
      input.onPromptDismiss ?? input.onPromptCancel,
    ),
  };
}

/**
 * Fills the progress announce string for the active step.
 *
 * @param slice - QuestionBoard slice with progress metadata.
 * @returns Bulgarian announce string for aria-label.
 */
export function questionBoardProgressAnnounce(
  slice: QuestionBoardSlice,
): string {
  return fillBranchPlaceholders(slice.progress.announceTemplate, {
    current: slice.progress.current,
    total: slice.progress.total,
  });
}

/**
 * Resolves the next radio index for arrow/home/end keys, or null when ignored.
 *
 * @param key - KeyboardEvent.key value.
 * @param currentIndex - Index of the focused radio.
 * @param radioCount - Number of radios in the group.
 * @returns Next index or null when the key does not move focus.
 */
export function nextRadioTargetIndex(
  key: string,
  currentIndex: number,
  radioCount: number,
): number | null {
  if (radioCount === 0) {
    return null;
  }
  if (key === "ArrowRight" || key === "ArrowDown") {
    return (currentIndex + 1) % radioCount;
  }
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (currentIndex - 1 + radioCount) % radioCount;
  }
  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return radioCount - 1;
  }
  return null;
}

/**
 * Roving tabindex for one option inside a radio group.
 *
 * @param optionIndex - This option's index in the group.
 * @param selectedIndex - Selected option index, or -1 when none.
 * @param optionCount - Options in the group.
 * @returns 0 for the tab stop, -1 for off-tab-order radios.
 */
export function radioOptionTabIndex(
  optionIndex: number,
  selectedIndex: number,
  optionCount: number,
): number {
  if (optionCount === 0) {
    return -1;
  }
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0;
  return optionIndex === tabStop ? 0 : -1;
}
