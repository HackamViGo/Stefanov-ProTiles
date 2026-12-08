/**
 * @file price list page view model types.
 */

import type { BuiltPriceLabel } from "../pricing/buildPriceLabel";
import type { PageHeroViewModel } from "../site/pageHero";

/** Price column content for one catalog row on the price list. */
type PriceListCell = BuiltPriceLabel;

/** One name and price cell on the price list. */
export type PriceListRowViewModel = {
  /** Catalog `titleBg`. */
  titleBg: string;
  /** Formatted price, badge, or catalog override label. */
  price: PriceListCell;
};

/** Section block with a heading and rows. */
export type PriceListSectionViewModel = {
  /** Catalog section id. */
  sectionId: string;
  /** Localized section title. */
  title: string;
  /** Public rows in this section. */
  rows: PriceListRowViewModel[];
};

/** Props for the price list template. */
export type PriceListPageViewModel = {
  /** Full page hero from page-hero.json. */
  hero: PageHeroViewModel;
  /** Muted note under the bathroom table (pricing-page.json). */
  siliconeNote: string;
  /** Column headers for each section table. */
  tableHeaders: {
    description: string;
    labor: string;
  };
  /** Catalog sections in first-seen order. */
  sections: PriceListSectionViewModel[];
};
