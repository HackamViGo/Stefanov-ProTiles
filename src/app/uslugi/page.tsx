/**
 * @file services route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ServicesPageTemplate } from "@/ui/components/templates/services/ServicesPageTemplate";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadServicesPage } from "@/logic/services/loadServicesPage";

/** Supplies the document title for the services page in site chrome. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("services", SITE_PATHS.services);
}

/**
 * Renders the services page.
 */
export default function ServicesPage(): ReactElement {
  return <ServicesPageTemplate {...loadServicesPage()} />;
}
