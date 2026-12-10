/**
 * @file home route: reads Data through Logic, fills the template.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadHomePage } from "@/logic/home/loadHomePage";

/** Supplies the document title for the public home page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("home") };
}

/**
 * Renders the public home page at `/`.
 */
export default function HomePage(): ReactElement {
  return <HomePageTemplate {...loadHomePage()} />;
}
