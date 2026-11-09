/**
 * @file about-us route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { AboutUsPageTemplate } from "../../components/templates/AboutUsPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadAboutUsPage } from "../../site/marketing/loadAboutUsPage";

/** Supplies the document title for the about-us page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("about-us") };
}

/**
 * Renders the about-us page.
 */
export default function AboutUsPage(): ReactElement {
  return <AboutUsPageTemplate {...loadAboutUsPage()} />;
}
