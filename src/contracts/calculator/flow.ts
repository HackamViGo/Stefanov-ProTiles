/**
 * @file calculator flow definition types for content/calculator/*.json.
 * @see ../../../../UI-LOGIC-DATA.md
 */

/** Branch identifiers for the four calculator flows. */
export type BranchId = "bathroom" | "interior" | "exterior" | "staircase";

/** How an option is presented and answered. */
export type OptionKind = "choice" | "toggle" | "quantity";

/** Units allowed on quantity options in flows. */
export type QuantityUnit = "m2" | "linear_m" | "item" | "cm";

/** Copy on the implicit final screen. */
export type FinalCopy = {
  /** Screen title above the offer. */
  titleBg: string;
  /** Primary inquiry CTA label. */
  inquiryCtaBg: string;
  /** Offer panel heading on question screens. */
  offerTitleBg: string;
  /** Empty-offer sentence before any counting line. */
  emptyOfferBg: string;
  /** Group heading for lines in the total. */
  includedGroupBg: string;
  /** Group heading for inspection and quotation lines. */
  afterVisitGroupBg: string;
  /** Total row label prefix. */
  totalLabelBg: string;
  /** Single footer disclaimer. */
  disclaimerBg: string;
  /** Restart control label. */
  restartBg: string;
  /** Eyebrow on question steps. */
  eyebrowBg: string;
  /** Label-only hint for photos on the final screen (Q21). */
  photosHintBg: string;
  /** Empty-offer message when the flow ends on a routesToFinal skip. */
  priorityOfferBg: string;
};

/** Parsed flow from content/calculator/<branch>.json. */
export type FlowDefinition = {
  /** Branch id matching the file name. */
  id: BranchId;
  /** Hidden page title for accessibility. */
  titleBg: string;
  /** Question steps; the final screen is implicit. */
  steps: StepDefinition[];
  /** Final screen copy. */
  finalBg: FinalCopy;
};

/** Gates a step to one material or branch choice. */
export type StepVisibleWhen = {
  /** Exclusive group that gates this step. */
  groupId: string;
  /** Any of these selected option ids make the step visible. */
  optionIds: string[];
};

/** One wizard step. */
export type StepDefinition = {
  /** Unique step id in the flow. */
  id: string;
  /** Step question (h2). */
  questionBg: string;
  /** Optional hint under the question. */
  hintBg?: string;
  /** Auto-advance after exclusive choice or manual Next. */
  advance: "auto" | "manual";
  /** Option groups on this step. */
  groups: GroupDefinition[];
  /** Optional escape control. */
  escape?: EscapeDefinition;
  /** Group ids that need a selection before Next. */
  requiredGroups: string[];
  /** Shown when Next is disabled. */
  nextHintBg?: string;
  /** Soft-required group: warn once on Next, then allow continue. */
  nudgeGroup?: StepNudgeGroup;
  /** Ordered soft-required groups (checked before a single `nudgeGroup`). */
  nudgeGroups?: StepNudgeGroup[];
  /** Optional modal after Next (e.g. debris haul). */
  prompt?: PromptDefinition;
  /** When set, step is hidden unless the group matches. */
  visibleWhen?: StepVisibleWhen;
};

/** One nudge before Next when a group is still empty. */
export type StepNudgeGroup = {
  /** Group that should be answered. */
  groupId: string;
  /** Copy shown on options after the first blocked Next. */
  promptBg: string;
};

/** Shown on Next when `showWhen` matches watched quantities. */
export type PromptDefinition = {
  /** Unique prompt id in the flow (e.g. debris). */
  id: string;
  /** Dialog title. */
  titleBg: string;
  /** Dialog body copy. */
  bodyBg: string;
  /** Affirmative button. */
  yesBg: string;
  /** Negative button. */
  noBg: string;
  /** When to show the dialog. */
  showWhen: "anyPositiveQuantity";
  /** Option ids whose quantities trigger the prompt. */
  watch: string[];
  /** Catalog line added when the user picks yes. */
  yesAddsLineOf: string;
};

/** One group of options within a step. */
export type GroupDefinition = {
  /** Unique group id in the flow. */
  id: string;
  /** Visible legend when the step has two groups. */
  titleBg?: string;
  /** Exclusive or multiple selection. */
  mode: "exclusive" | "multiple";
  /** When set, every quantity option must be selected with a positive value. */
  requireEveryQuantity?: boolean;
  /** Selectable options. */
  options: OptionDefinition[];
};

/** One selectable option. */
export type OptionDefinition = {
  /** Unique option id in the flow. */
  id: string;
  /** Presentation kind. */
  kind: OptionKind;
  /** Card title. */
  titleBg: string;
  /** Optional description. */
  descriptionBg?: string;
  /** Catalog code when priced or status-only. */
  catalogCode?: string;
  /** Quantity unit; required for quantity kind. */
  unit?: QuantityUnit;
  /** Input step for quantity fields. */
  step?: number;
  /** Named measure id for area-style quantities. */
  measureId?: string;
  /** Choice-only: fixed measure value when this option is selected. */
  measureValue?: number;
  /** Measure that multiplies a priced choice or toggle. */
  quantityFrom?: string;
  /** Premium line: (catalogCode rate − base rate) × quantityFrom (P11). */
  baseCatalogCode?: string;
  /** Choice-only: jump to final after this pick. */
  routesToFinal?: boolean;
  /** When true, selecting clears other options and quantities in the same group. */
  clearsGroup?: boolean;
  /** Choice/toggle: show included badge without a separate catalog offer line. */
  includedInPackage?: boolean;
  /** Multiplies priced labor on the same step (e.g. laying pattern +20%). */
  laborRateFactor?: number;
  /** When `hide`, catalog lines still price but cards omit the hint. */
  catalogPriceHint?: "hide";
  /** Choice-only: routes wizard without catalog or measure on this option. */
  branchGate?: true;
};

/** Escape control below options. */
export type EscapeDefinition = {
  /** Unique escape id in the flow. */
  id: string;
  /** Button label. */
  labelBg: string;
  /** Offer line label when triggered. */
  lineLabelBg: string;
  /** Effect on answers and routing. */
  effect: "add_inspection_line" | "skip_to_final";
};
