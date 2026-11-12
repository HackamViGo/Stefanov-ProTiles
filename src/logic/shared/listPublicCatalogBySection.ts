/**
 * @file groups public catalog rows by section.
 */

import { formatCatalogLaborPrice } from "./formatCatalogLaborPrice";
import type { PricingDisplayLabels } from "./pricingDisplayLabels";
import type {
  PricingCatalog,
  PricingSectionId,
  PublicCatalogSection,
} from "./pricingTypes";
import { PRICING_SECTION_ORDER } from "./pricingTypes";

/**
 * Lists public catalog items grouped for the price-list page.
 * {@link formatCatalogLaborPrice} {@link PRICING_SECTION_ORDER}
 *
 * @param catalog - Parsed pricing catalog.
 * @param labels - Display copy from {@link loadPricingDisplayLabels}.
 * @returns Ordered public sections with formatted price labels.
 * @throws {Error} When a public row references an unknown pricing section.
 */
export function listPublicCatalogBySection(
  catalog: PricingCatalog,
  labels: PricingDisplayLabels,
): PublicCatalogSection[] {
  const publicItems = catalog.items.filter(
    (item) => item.visibility === "public",
  );
  const bySection = new Map<PricingSectionId, typeof publicItems>();

  for (const id of PRICING_SECTION_ORDER) {
    bySection.set(id, []);
  }

  for (const item of publicItems) {
    const sectionId = item.section;
    if (!bySection.has(sectionId)) {
      throw new Error(
        `Catalog item ${item.code} has unknown public section "${sectionId}"`,
      );
    }
    bySection.get(sectionId)?.push(item);
  }

  return PRICING_SECTION_ORDER.flatMap((id) => {
    const items = bySection.get(id);
    if (items === undefined || items.length === 0) return [];
    return [
      {
        id,
        labelBg: labels.sectionLabels[id],
        items: items.map((item) => ({
          code: item.code,
          titleBg: item.titleBg,
          priceLabel: formatCatalogLaborPrice(item, labels),
        })),
      },
    ];
  });
}
