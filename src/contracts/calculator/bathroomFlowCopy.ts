/**
 * @file bathroom calculator copy from content/calculator/bathroom.json.
 */

import type { FlowChoiceOption } from "./types";

/** Estimate disclaimer and demolition copy for the summary step. */
export type BathroomEstimateCopy = {
  /** Disclaimer below the estimate table. */
  disclaimerBg: string;
  /** Label when demolition scope is skipped. */
  demolitionSkipLabelBg: string;
};

/** Bathroom wizard copy and navigation labels. */
export type BathroomFlowCopyViewModel = {
  /** Flow id from content. */
  id: string;
  /** Flow title in Bulgarian. */
  titleBg: string;
  /** Introductory description. */
  descriptionBg: string;
  /** Copy grouped by wizard step. */
  steps: {
    floorBand: { titleBg: string; choices: FlowChoiceOption[] };
    tilePackage: { titleBg: string; choices: FlowChoiceOption[] };
    summary: {
      titleBg: string;
      subtotalLabelBg: string;
      tableHeaderPositionBg: string;
      tableHeaderLaborBg: string;
      quotationNoticeBg: string;
      estimateLoadingBg: string;
      contactsHref: string;
      contactsButtonBg: string;
    };
  };
  /** Back, next, and restart button labels. */
  nav: { backBg: string; nextBg: string; restartBg: string };
  /** Estimate-specific copy for the summary step. */
  estimate: BathroomEstimateCopy;
};
