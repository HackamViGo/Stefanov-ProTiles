/**
 * @file about-us route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { AboutUsPageTemplate } from "../../components/templates/AboutUsPageTemplate";
import { loadDocumentTitle } from "../../logic/site/loadSiteMeta";
import { loadAboutUsPage } from "../../logic/about-us/loadAboutUsPage";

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
