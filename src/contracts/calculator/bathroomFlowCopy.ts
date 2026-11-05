/**
 * @file UI-LOGIC-DATA.md — bathroom calculator copy from content/calculator/bathroom.json.
 */

import type { FlowChoiceOption } from "./types";

export type BathroomEstimateCopy = {
  disclaimerBg: string;
  demolitionSkipLabelBg: string;
};

export type BathroomFlowCopyViewModel = {
  id: string;
  titleBg: string;
  descriptionBg: string;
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
  nav: { backBg: string; nextBg: string; restartBg: string };
  estimate: BathroomEstimateCopy;
};
