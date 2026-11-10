/**
 * @file price-list page view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** One catalog section block on the price-list page. */
export type PriceListBlockView = {
  /** Block discriminator; always `section` on the price-list page. */
  kind: "section";
  /** Section payload for one catalog table. */
  section: {
    /** Section id. */
    id: string;
    /** Section heading in Bulgarian. */
    labelBg: string;
    /** Rows in the section table. */
    items: {
      /** Stable catalog code. */
      code: string;
      /** Bulgarian service title. */
      titleBg: string;
      /** Formatted labor price label. */
      priceLabel: string;
    }[];
  };
};

/** Props for the price-list route template. */
export type PriceListPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Silicone pricing footnote. */
  siliconeNote: string;
  /** Table column headings. */
  tableHeaders: { code: string; description: string; labor: string };
  /** Ordered catalog sections. */
  blocks: PriceListBlockView[];
};
