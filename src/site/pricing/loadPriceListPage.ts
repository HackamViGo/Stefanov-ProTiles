/**
 * @file UI-LOGIC-DATA.md — price-list route view model.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../marketing/parsePagesData";
import { loadPricingCatalog } from "./loadPricingCatalog";
import { listPublicCatalogBySection } from "./listPublicCatalogBySection";
import type { PublicCatalogSection } from "./pricingTypes";

type PriceListBlock =
  | { kind: "section"; section: PublicCatalogSection }
  | {
      kind: "calculatorCta";
      title: string;
      text: string;
      buttonLabel: string;
      buttonHref: string;
    };

function parsePriceListPageData(raw: unknown): {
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
  return raw as {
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

/**
 * Builds the price-list page view model.
 * {@link readContentJson} {@link parsePagesData} {@link loadPricingCatalog}
 * {@link listPublicCatalogBySection}
 *
 * @returns Hero copy, note, tariff version, and catalog blocks.
 */
export function loadPriceListPage() {
  const pages = parsePagesData(readContentJson("content/pages.json"));
  const pageCopy = parsePriceListPageData(
    readContentJson("content/pricing-page.json"),
  );
  const catalog = loadPricingCatalog();
  const sections = listPublicCatalogBySection(catalog);

  const blocks: PriceListBlock[] = [];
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
      lead: `${hero.lead} (версия ${catalog.tariffVersion}).`,
    },
    siliconeNote: pageCopy.siliconeNote,
    tableHeaders: pageCopy.tableHeaders,
    blocks,
  };
}
