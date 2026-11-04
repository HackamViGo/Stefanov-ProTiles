/**
 * @file UI-LOGIC-DATA.md — services route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ServicesPageTemplate } from "../../components/templates/ServicesPageTemplate";
import { loadServicesPage } from "../../site/marketing/loadServicesPage";

export const metadata: Metadata = {
  title: "Услуги",
};

/**
 * Renders the services page.
 * {@link loadServicesPage}
 *
 * @returns The filled services template.
 */
export default function ServicesPage(): ReactElement {
  return <ServicesPageTemplate {...loadServicesPage()} />;
}
