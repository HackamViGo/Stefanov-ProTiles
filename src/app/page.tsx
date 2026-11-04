/**
 * @file UI-LOGIC-DATA.md — home route: reads Data through Logic, fills the template.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { HomePageTemplate } from "../components/templates/HomePageTemplate";
import { loadHomePage } from "../site/marketing/loadHomePage";

export const metadata: Metadata = {
  title: "Начало",
};

/**
 * Renders the public home page.
 * {@link loadHomePage}
 *
 * @returns The filled home template.
 */
export default function HomePage(): ReactElement {
  return <HomePageTemplate {...loadHomePage()} />;
}
