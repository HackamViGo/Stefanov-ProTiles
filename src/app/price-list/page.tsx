/**
 * @file price-list route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PriceListPageTemplate } from "../../components/templates/PriceListPageTemplate";
import { loadDocumentTitle } from "../../logic/site/loadSiteMeta";
import { loadPriceListPage } from "../../logic/price-list/loadPriceListPage";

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
