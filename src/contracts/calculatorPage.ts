/**
 * @file UI-LOGIC-DATA.md — calculator page view model shared by Logic and templates.
 */

import type { BathroomFlowCopyViewModel } from "./calculator/bathroomFlowCopy";
import type { CalculatorCatalogSnapshot } from "./calculator/types";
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
  bathroom: BathroomFlowCopyViewModel;
  catalog: CalculatorCatalogSnapshot;
};
