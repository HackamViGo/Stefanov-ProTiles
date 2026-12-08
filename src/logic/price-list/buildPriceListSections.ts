/**
 * @file groups public catalog rows into ordered sections (P2-1).
 */

import { buildPriceLabel } from "../../contracts/pricing/buildPriceLabel";
import type {
  CatalogItem,
  PricingCatalog,
} from "../../contracts/pricing/catalogSchema";
import type { PricingDisplayLabels } from "../../contracts/pricing/displayLabelsSchema";
import type { PriceListPageCopy } from "../../contracts/price-list/priceListPageSchema";
import type {
  PriceListPageViewModel,
  PriceListSectionViewModel,
} from "../../contracts/price-list/priceListPage";

function isPublicItem(item: CatalogItem): boolean {
  return item.visibility === "public";
}

function sectionOrder(catalog: PricingCatalog): string[] {
  const order: string[] = [];
  const seen = new Set<string>();
  for (const item of catalog.items) {
    if (!isPublicItem(item)) {
      continue;
    }
    if (!seen.has(item.section)) {
      seen.add(item.section);
      order.push(item.section);
    }
  }
  return order;
}

function rowsForSection(
  catalog: PricingCatalog,
  sectionId: string,
  labels: PricingDisplayLabels,
): PriceListSectionViewModel["rows"] {
  const rows: PriceListSectionViewModel["rows"] = [];
  for (const item of catalog.items) {
    if (!isPublicItem(item) || item.section !== sectionId) {
      continue;
    }
    rows.push({
      titleBg: item.titleBg,
      price: buildPriceLabel(item, labels),
    });
  }
  return rows;
}

/**
 * Builds ordered sections with row view models for the price list page.
 *
 * @param catalog - Full validated catalog.
 * @param labels - Display labels for units and badges.
 * @param pageCopy - Section titles from pricing-page.json.
 * @returns Section list in first-seen catalog order.
 */
export function buildPriceListSections(
  catalog: PricingCatalog,
  labels: PricingDisplayLabels,
  pageCopy: PriceListPageCopy,
): PriceListPageViewModel["sections"] {
  return sectionOrder(catalog).map((sectionId) => ({
    sectionId,
    title: pageCopy.sectionLabels[sectionId] as string,
    rows: rowsForSection(catalog, sectionId, labels),
  }));
}
