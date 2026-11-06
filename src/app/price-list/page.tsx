/**
 * @file price-list route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PriceListPageTemplate } from "../../components/templates/PriceListPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadPriceListPage } from "../../site/pricing/loadPriceListPage";

/** Supplies the document title for the price list page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("price-list") };
}

/**
 * Renders the price-list page.
 */
export default function PriceListPage(): ReactElement {
  return <PriceListPageTemplate {...loadPriceListPage()} />;
}
