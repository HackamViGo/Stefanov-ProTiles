/**
 * @file price-list route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PriceListPageTemplate } from "@/ui/components/templates/price-list/PriceListPageTemplate";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadPriceListPage } from "@/logic/price-list/loadPriceListPage";

/** Supplies the document title for the price list page. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("price-list", SITE_PATHS.priceList);
}

/**
 * Renders the public tariff catalog.
 */
export default function PriceListPage(): ReactElement {
  return <PriceListPageTemplate {...loadPriceListPage()} />;
}
