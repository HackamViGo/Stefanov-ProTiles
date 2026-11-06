/**
 * @file calculator route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { CalculatorPageTemplate } from "../../components/templates/CalculatorPageTemplate";
import { loadCalculatorPage } from "../../site/calculator/loadCalculatorPage";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";

/** Supplies the document title for the calculator page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("calculator") };
}

/**
 * Renders the calculator page with server-loaded copy and catalog snapshot.
 */
export default function CalculatorPage(): ReactElement {
  return <CalculatorPageTemplate {...loadCalculatorPage()} />;
}
