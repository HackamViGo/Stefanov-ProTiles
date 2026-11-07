/**
 * @file calculator UI view models shared by Logic and templates.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type {
  EscapeDefinition,
  FinalCopy,
  FlowDefinition,
  OptionKind,
  PromptDefinition,
} from "./flow";

/** Badge variants on options and offer lines. */
export type CalculatorBadge = "inspection" | "quotation" | "included" | "gift";

/** One option ready for molecules. */
export type OptionViewModel = {
  /** Option id. */
  id: string;
  /** Option kind. */
  kind: OptionKind;
  /** Title copy. */
  titleBg: string;
  /** Description copy. */
  descriptionBg?: string;
  /** Price hint such as "от 1 250 €". */
  priceHintBg?: string;
  /** Status badge when not priced. */
  badge?: CalculatorBadge;
  /** Localized badge label. */
  badgeLabelBg?: string;
  /** Unit label for quantity fields. */
  unitLabelBg?: string;
  /** Quantity input step. */
  step?: number;
  /** Skip to final when chosen. */
  routesToFinal?: boolean;
};

/** One group in a step view model. */
export type GroupViewModel = {
  /** Group id. */
  id: string;
  /** Legend text when present. */
  titleBg?: string;
  /** Selection mode. */
  mode: "exclusive" | "multiple";
  /** Rendered options. */
  options: OptionViewModel[];
};

/** One step ready for CalculatorStep. */
export type StepViewModel = {
  /** Step id. */
  id: string;
  /** Question copy. */
  questionBg: string;
  /** Hint copy. */
  hintBg?: string;
  /** Advance mode. */
  advance: "auto" | "manual";
  /** Groups on this step. */
  groups: GroupViewModel[];
  /** Escape control. */
  escape?: EscapeDefinition;
  /** Optional Next prompt (debris). */
  prompt?: PromptDefinition;
  /** Required groups for Next. */
  requiredGroups: string[];
  /** Disabled Next hint. */
  nextHintBg?: string;
  /** Zero-based index in the flow. */
  index: number;
};

/** Offer line section grouping. */
export type EstimateLineGroup = "included" | "after";

/** One offer line for OfferLine. */
export type EstimateLineViewModel = {
  /** Stable line id. */
  id: string;
  /** Primary label. */
  labelBg: string;
  /** Quantity or package note. */
  noteBg?: string;
  /** Formatted price when counting. */
  priceLabelBg?: string;
  /** Status badge. */
  badge?: CalculatorBadge;
  /** Offer grouping. */
  group: EstimateLineGroup;
};

/** Live or final offer summary. */
export type EstimateViewModel = {
  /** Rendered lines. */
  lines: EstimateLineViewModel[];
  /** Total label such as "от 6 715 €". */
  totalLabelBg?: string;
  /** Count of after-visit lines. */
  afterVisitCount: number;
  /** Empty-state copy when no counting lines. */
  emptyOfferBg: string;
  /** Group headings and disclaimer from final copy. */
  includedGroupBg: string;
  /** After-visit group heading copy. */
  afterVisitGroupBg: string;
  /** Footer disclaimer under the total. */
  disclaimerBg: string;
  /** Label before the formatted total amount. */
  totalRowLabelBg: string;
  /** Offer panel title on step screens. */
  offerTitleBg: string;
};

/** Parsed flow with view-ready steps. */
export type FlowViewModel = {
  /** Branch id. */
  id: FlowDefinition["id"];
  /** Hidden title. */
  titleBg: string;
  /** Step view models. */
  steps: StepViewModel[];
  /** Final copy block. */
  finalBg: FinalCopy;
  /** Step count for progress. */
  stepCount: number;
};
