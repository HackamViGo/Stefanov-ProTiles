/**
 * @file UI-LOGIC-DATA.md — price-list route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PriceListPageTemplate } from "../../components/templates/PriceListPageTemplate";
import { loadPriceListPage } from "../../site/pricing/loadPriceListPage";

export const metadata: Metadata = {
  title: "Цени",
};

/**
 * Renders the price-list page.
 * {@link loadPriceListPage}
 *
 * @returns The filled price-list template.
 */
export default function PriceListPage(): ReactElement {
  return <PriceListPageTemplate {...loadPriceListPage()} />;
}
