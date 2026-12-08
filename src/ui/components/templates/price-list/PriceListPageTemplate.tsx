/**
 * @file price list page layout (P2-1).
 */

import type { ReactElement } from "react";
import type { PriceListPageViewModel } from "@/contracts/price-list/priceListPage";
import { PageHero } from "../../organisms/shared/PageHero";
import { PriceListCatalog } from "../../organisms/price-list/PriceListCatalog";

/**
 * Composes the price list hero and catalog blocks.
 *
 * @param props - View model from {@link loadPriceListPage}.
 */
export function PriceListPageTemplate(
  props: PriceListPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <PriceListCatalog
        sections={props.sections}
        siliconeNote={props.siliconeNote}
        tableHeaders={props.tableHeaders}
      />
    </>
  );
}
