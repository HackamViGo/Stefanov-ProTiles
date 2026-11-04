/**
 * @file UI-LOGIC-DATA.md — price-list page view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "./pageHero";

export type PriceListCatalogItemView = {
  code: string;
  titleBg: string;
  priceLabel: string;
};

export type PriceListSectionView = {
  id: string;
  labelBg: string;
  items: PriceListCatalogItemView[];
};

export type PriceListBlockView =
  | { kind: "section"; section: PriceListSectionView }
  | {
      kind: "calculatorCta";
      title: string;
      text: string;
      buttonLabel: string;
      buttonHref: string;
    };

export type PriceListPageViewModel = {
  hero: PageHeroViewModel;
  siliconeNote: string;
  tableHeaders: { code: string; description: string; labor: string };
  blocks: PriceListBlockView[];
};
