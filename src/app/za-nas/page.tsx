/**
 * @file about-us route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { AboutUsPageTemplate } from "@/ui/components/templates/about-us/AboutUsPageTemplate";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadAboutUsPage } from "@/logic/about-us/loadAboutUsPage";

/** Supplies the document title for the about-us page in site chrome. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("about-us", SITE_PATHS.aboutUs);
}

/**
 * Renders the about-us page.
 */
export default function AboutUsPage(): ReactElement {
  return <AboutUsPageTemplate {...loadAboutUsPage()} />;
}
