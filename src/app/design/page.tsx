/**
 * @file dev-only preview of the home page.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePageTemplate } from "../../components/templates/HomePageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadHomePage } from "../../site/marketing/loadHomePage";

/** Supplies noindex metadata and the home document title for the dev preview route. */
export function generateMetadata(): Metadata {
  return {
    title: loadDocumentTitle("home"),
    robots: { index: false, follow: false },
  };
}

/**
 * Shows the home page while the app is in development.
 */
export default function DesignPage(): ReactElement {
  if (process.env.NODE_ENV !== "development") notFound();
  return <HomePageTemplate {...loadHomePage()} />;
}
