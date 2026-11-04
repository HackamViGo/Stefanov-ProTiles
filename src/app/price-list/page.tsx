/**
 * @file UI-LOGIC-DATA.md — price-list route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PriceListPageTemplate } from "../../components/templates/PriceListPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadPriceListPage } from "../../site/pricing/loadPriceListPage";

export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("price-list") };
}

/**
 * Renders the price-list page.
 */
export default function PriceListPage(): ReactElement {
  return <PriceListPageTemplate {...loadPriceListPage()} />;
}
