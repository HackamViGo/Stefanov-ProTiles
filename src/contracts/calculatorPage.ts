/**
 * @file UI-LOGIC-DATA.md — calculator page view model shared by Logic and templates.
 */

import type {
  CalculatorCatalogSnapshot,
  FlowChoiceOption,
} from "./calculator/types";
import type { PageHeroViewModel } from "./pageHero";

export type CalculatorPageViewModel = {
  hero: PageHeroViewModel;
  categories: {
    id: string;
    titleBg: string;
    descriptionBg: string;
    enabled: boolean;
  }[];
  comingSoonBg: string;
  bathroom: {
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
  };
  catalog: CalculatorCatalogSnapshot;
};
