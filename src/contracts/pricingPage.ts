/**
 * @file price-list page view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "./pageHero";

/** One catalog row on the price-list page. */
export type PriceListCatalogItemView = {
  /** Stable catalog code. */
  code: string;
  /** Bulgarian service title. */
  titleBg: string;
  /** Formatted labor price label. */
  priceLabel: string;
};

/** One priced section block. */
export type PriceListSectionView = {
  /** Section id. */
  id: string;
  /** Section heading in Bulgarian. */
  labelBg: string;
  /** Rows in the section table. */
  items: PriceListCatalogItemView[];
};

/** Either a catalog section or a calculator call-to-action block. */
export type PriceListBlockView =
  | { kind: "section"; section: PriceListSectionView }
  | {
      kind: "calculatorCta";
      title: string;
      text: string;
      buttonLabel: string;
      buttonHref: string;
    };

/** Props for the price-list route template. */
export type PriceListPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Silicone pricing footnote. */
  siliconeNote: string;
  /** Table column headings. */
  tableHeaders: { code: string; description: string; labor: string };
  /** Ordered page blocks. */
  blocks: PriceListBlockView[];
};
