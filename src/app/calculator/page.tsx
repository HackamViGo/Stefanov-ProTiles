/**
 * @file UI-LOGIC-DATA.md — calculator stub route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { CalculatorPageTemplate } from "../../components/templates/CalculatorPageTemplate";
import { loadCalculatorPage } from "../../site/calculator/loadCalculatorPage";

export const metadata: Metadata = {
  title: "Калкулатор",
};

/**
 * Shows the calculator stub page.
 * {@link loadCalculatorPage}
 *
 * @returns The filled calculator template.
 */
export default function CalculatorPage(): ReactElement {
  return <CalculatorPageTemplate {...loadCalculatorPage()} />;
}
