/**
 * @file price-list page layout.
 */

import type { ReactElement } from "react";
import type { PriceListPageViewModel } from "@/contracts/price-list/priceListPage";
import { PriceCatalogBlocks } from "../../organisms/price-list/PriceCatalogBlocks";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges the price-list hero and catalog blocks.
 *
 * @param props - Price-list page view model from Logic.
 */
export function PriceListPageTemplate(
  props: PriceListPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <PriceCatalogBlocks
        tableHeaders={props.tableHeaders}
        blocks={props.blocks}
        siliconeNote={props.siliconeNote}
      />
    </>
  );
}
