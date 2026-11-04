/**
 * @file UI-LOGIC-DATA.md — about route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { AboutPageTemplate } from "../../components/templates/AboutPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadAboutPage } from "../../site/marketing/loadAboutPage";

export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("about-us") };
}

/**
 * Renders the about page.
 */
export default function AboutPage(): ReactElement {
  return <AboutPageTemplate {...loadAboutPage()} />;
}
