/**
 * @file UI-LOGIC-DATA.md — calculator route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { CalculatorPageTemplate } from "../../components/templates/CalculatorPageTemplate";
import { loadCalculatorPage } from "../../site/calculator/loadCalculatorPage";

export const metadata: Metadata = {
  title: "Калкулатор",
};

/**
 * Renders the calculator page with server-loaded copy and catalog snapshot.
 */
export default function CalculatorPage(): ReactElement {
  const page = loadCalculatorPage();
  return <CalculatorPageTemplate {...page} />;
}
