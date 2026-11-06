/**
 * @file calculator page view model shared by Logic and templates.
 */

import type { BathroomFlowCopyViewModel } from "./calculator/bathroomFlowCopy";
import type { CalculatorCatalogSnapshot } from "./calculator/types";
import type { PageHeroViewModel } from "./pageHero";

/** Props for the calculator route template. */
export type CalculatorPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Calculator category cards. */
  categories: {
    id: string;
    titleBg: string;
    descriptionBg: string;
    enabled: boolean;
  }[];
  /** Copy shown when a category is not yet available. */
  comingSoonBg: string;
  /** Bathroom flow copy and steps. */
  bathroom: BathroomFlowCopyViewModel;
  /** Pricing catalog snapshot for estimates. */
  catalog: CalculatorCatalogSnapshot;
};
