/**
 * @file price list route view model (P1-1, P4-1).
 */

import type { PriceListPageViewModel } from "../../contracts/price-list/priceListPage";
import { parsePriceListPageCopy } from "../../contracts/price-list/priceListPageSchema";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { loadPricingCatalog } from "../pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../pricing/loadPricingDisplayLabels";
import { buildPriceListSections } from "./buildPriceListSections";

const PAGE_COPY_PATH = "content/price-list/pricing-page.json";

/**
 * Loads hero copy and grouped catalog rows for `<price-list>`.
 *
 * @returns Hero and catalog sections for `<price-list>`.
 */
export function loadPriceListPage(): PriceListPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const catalog = loadPricingCatalog();
  const labels = loadPricingDisplayLabels();
  const pageCopy = parsePriceListPageCopy(readContentJson(PAGE_COPY_PATH));
  return {
    hero: pages["price-list"],
    siliconeNote: pageCopy.siliconeNote,
    tableHeaders: pageCopy.tableHeaders,
    sections: buildPriceListSections(catalog, labels, pageCopy),
  };
}
