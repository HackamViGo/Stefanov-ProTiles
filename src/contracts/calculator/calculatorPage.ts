/**
 * @file calculator page view model.
 */

import type { BranchId, FlowDefinition } from "./flow";
import type { FlowViewModel } from "./viewModels";
import type { CalculatorCatalog, CalculatorDisplayLabels } from "./catalog";

/** One category on the entry picker. */
type CalculatorCategoryCard = {
  /** Branch id. */
  id: BranchId;
  /** Card title. */
  titleBg: string;
  /** Short description. */
  descriptionBg: string;
  /** When false, picker shows a disabled card (stub branch). */
  enabled: boolean;
};

/** Final-screen layout copy from calculator-page.json. */
export type CalculatorFinalLayoutCopy = {
  /** Ready badge above the final offer title. */
  readyBadgeBg: string;
  /** Accordion summary for included lines (`{count}` in Data). */
  includedToggleBg: string;
  /** Accordion summary for after-visit lines (`{count}` in Data). */
  afterToggleBg: string;
};

/** Final-screen messenger and photos copy. */
export type CalculatorFinalChannelsCopy = {
  /** WhatsApp button label. */
  channelWhatsAppLabelBg: string;
  /** Viber button label. */
  channelViberLabelBg: string;
  /** Phone button label. */
  channelPhoneLabelBg: string;
  /** Clipboard fallback message when chat does not prefill. */
  channelCopyConfirmBg: string;
  /** Photos hand-off button label. */
  photosSendLabelBg: string;
  /** Extra line appended when opening chat for photos. */
  photosChannelExtraLineBg: string;
  /** Summary header template with `{branch}` placeholder. */
  channelSummaryHeaderBg: string;
  /** Summary total template with `{branch}` and `{total}` placeholders. */
  channelSummaryTotalBg: string;
};

/** Calculator page copy from content/calculator-page.json. */
type CalculatorPageCopy = {
  /** Hero eyebrow. */
  heroEyebrowBg: string;
  /** Hero title. */
  heroTitleBg: string;
  /** Hero lead. */
  heroLeadBg: string;
  /** Picker instruction. */
  pickerLabelBg: string;
  /** Picker duration hint (Q18). */
  pickerDurationBg: string;
  /** Mobile offer bar jump action (Q10). */
  offerBarJumpLabelBg: string;
  /** Offer bar label when there is no total yet. */
  offerBarEmptyTotalBg: string;
  /** Suffix for collapsed offer lines (“+N …”). */
  offerMoreLinesSuffixBg: string;
  /** Free visit link label. */
  freeVisitLabelBg: string;
  /** Free visit href. */
  freeVisitHref: string;
  /** Quantity validation message. */
  quantityErrorBg: string;
  /** Back button label. */
  backLabelBg: string;
  /** Next button label. */
  nextLabelBg: string;
  /** Mobile offer jump label. */
  offerJumpLabelBg: string;
  /** U13 screen-reader step announce with `{current}` and `{total}`. */
  stepProgressAnnounceBg: string;
  /** Category cards. */
  categories: CalculatorCategoryCard[];
  /** Direct contact labels and photo hand-off copy. */
  finalChannels: CalculatorFinalChannelsCopy;
  /** Final offer accordion and ready-badge copy. */
  finalLayout: CalculatorFinalLayoutCopy;
};

/** Loaded calculator page props. */
export type CalculatorPageViewModel = {
  /** Page hero and picker copy. */
  copy: CalculatorPageCopy;
  /** Flow view models keyed by branch. */
  flows: Record<BranchId, FlowViewModel>;
  /** Parsed flows for client estimate. */
  flowDefinitions: Record<BranchId, FlowDefinition>;
  /** Catalog snapshot for client estimate. */
  catalog: CalculatorCatalog;
  /** Labels for client estimate. */
  displayLabels: CalculatorDisplayLabels;
  /** Public phone for tel/WA/Viber or null when unset. */
  contactPhone: string | null;
};
