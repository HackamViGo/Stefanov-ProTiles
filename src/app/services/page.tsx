/**
 * @file services route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ServicesPageTemplate } from "../../components/templates/ServicesPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadServicesPage } from "../../site/marketing/loadServicesPage";

/** Supplies the document title for the services page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("services") };
}

/**
 * Renders the services page.
 */
export default function ServicesPage(): ReactElement {
  return <ServicesPageTemplate {...loadServicesPage()} />;
}
