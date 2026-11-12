/**
 * @file price-list route view model.
 */

import type {
  PriceListBlockView,
  PriceListPageViewModel,
} from "../../contracts/price-list/priceListPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { loadPricingCatalog } from "../shared/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../shared/loadPricingDisplayLabels";
import { listPublicCatalogBySection } from "../shared/listPublicCatalogBySection";

/**
 * Validates pricing-page.json shape for the price-list route.
 * Uses {@link assertNonEmptyString} for required copy fields.
 */
function parsePriceListPageData(raw: unknown): {
  heroLeadTariffPattern: string;
  siliconeNote: string;
  tableHeaders: { code: string; description: string; labor: string };
} {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("pricing-page.json must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(
    record["heroLeadTariffPattern"],
    "pricing-page.json heroLeadTariffPattern",
  );
  assertNonEmptyString(
    record["siliconeNote"],
    "pricing-page.json siliconeNote",
  );
  const headersRaw = record["tableHeaders"];
  if (typeof headersRaw !== "object" || headersRaw === null) {
    throw new Error("pricing-page.json tableHeaders must be an object");
  }
  const headers = headersRaw as Record<string, unknown>;
  assertNonEmptyString(headers["code"], "pricing-page.json tableHeaders.code");
  assertNonEmptyString(
    headers["description"],
    "pricing-page.json tableHeaders.description",
  );
  assertNonEmptyString(
    headers["labor"],
    "pricing-page.json tableHeaders.labor",
  );
  return {
    heroLeadTariffPattern: record["heroLeadTariffPattern"],
    siliconeNote: record["siliconeNote"],
    tableHeaders: {
      code: headers["code"],
      description: headers["description"],
      labor: headers["labor"],
    },
  };
}

function formatHeroLeadWithTariff(
  pattern: string,
  lead: string,
  tariffVersion: string,
): string {
  return pattern
    .replace("{lead}", lead)
    .replace("{tariffVersion}", tariffVersion);
}

/**
 * Builds the price-list page view model.
 * Uses {@link readContentJson}, {@link parsePagesData}, {@link loadPricingCatalog},
 * {@link loadPricingDisplayLabels}, and {@link listPublicCatalogBySection}.
 *
 * @returns Hero copy, note, tariff version, and catalog blocks.
 */
export function loadPriceListPage(): PriceListPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const pageCopy = parsePriceListPageData(
    readContentJson("content/price-list/pricing-page.json"),
  );
  const catalog = loadPricingCatalog();
  const displayLabels = loadPricingDisplayLabels();
  const sections = listPublicCatalogBySection(catalog, displayLabels);

  const blocks: PriceListBlockView[] = sections.map((section) => ({
    kind: "section",
    section,
  }));

  const hero = pages["price-list"];
  return {
    hero: {
      eyebrow: hero.eyebrow,
      title: hero.title,
      lead: formatHeroLeadWithTariff(
        pageCopy.heroLeadTariffPattern,
        hero.lead,
        catalog.tariffVersion,
      ),
    },
    siliconeNote: pageCopy.siliconeNote,
    tableHeaders: pageCopy.tableHeaders,
    blocks,
  };
}
