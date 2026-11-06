/**
 * @file price-list route view model.
 */

import type {
  PriceListBlockView,
  PriceListPageViewModel,
} from "../../contracts/pricingPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../marketing/parsePagesData";
import { assertNonEmptyString } from "../marketing/assertContentStrings";
import { loadPricingCatalog } from "./loadPricingCatalog";
import { loadPricingDisplayLabels } from "./loadPricingDisplayLabels";
import { listPublicCatalogBySection } from "./listPublicCatalogBySection";

/**
 * Validates pricing-page.json shape for the price-list route.
 * Uses {@link assertNonEmptyString} for required copy fields.
 */
function parsePriceListPageData(raw: unknown): {
  heroLeadTariffPattern: string;
  siliconeNote: string;
  tableHeaders: { code: string; description: string; labor: string };
  calculatorCta: {
    title: string;
    text: string;
    buttonLabel: string;
    buttonHref: string;
  };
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
  return raw as {
    heroLeadTariffPattern: string;
    siliconeNote: string;
    tableHeaders: { code: string; description: string; labor: string };
    calculatorCta: {
      title: string;
      text: string;
      buttonLabel: string;
      buttonHref: string;
    };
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
  const pages = parsePagesData(readContentJson("content/page-hero.json"));
  const pageCopy = parsePriceListPageData(
    readContentJson("content/pricing-page.json"),
  );
  const catalog = loadPricingCatalog();
  const displayLabels = loadPricingDisplayLabels();
  const sections = listPublicCatalogBySection(catalog, displayLabels);

  const blocks: PriceListBlockView[] = [];
  for (const section of sections) {
    if (section.id === "preparation") {
      blocks.push({
        kind: "calculatorCta",
        title: pageCopy.calculatorCta.title,
        text: pageCopy.calculatorCta.text,
        buttonLabel: pageCopy.calculatorCta.buttonLabel,
        buttonHref: pageCopy.calculatorCta.buttonHref,
      });
    }
    blocks.push({ kind: "section", section });
  }
  blocks.push({
    kind: "calculatorCta",
    title: pageCopy.calculatorCta.title,
    text: pageCopy.calculatorCta.text,
    buttonLabel: pageCopy.calculatorCta.buttonLabel,
    buttonHref: pageCopy.calculatorCta.buttonHref,
  });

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
