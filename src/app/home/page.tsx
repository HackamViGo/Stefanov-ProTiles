/**
 * @file home route: reads Data through Logic, fills the template.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { HomePageTemplate } from "../../components/templates/HomePageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadHomePage } from "../../site/marketing/loadHomePage";

/** Supplies the document title for the public home page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("home") };
}

/**
 * Renders the public home page.
 */
export default function HomePage(): ReactElement {
  return <HomePageTemplate {...loadHomePage()} />;
}
