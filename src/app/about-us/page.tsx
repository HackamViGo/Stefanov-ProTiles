/**
 * @file UI-LOGIC-DATA.md — about route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { AboutPageTemplate } from "../../components/templates/AboutPageTemplate";
import { loadAboutPage } from "../../site/marketing/loadAboutPage";

export const metadata: Metadata = {
  title: "За нас",
};

/**
 * Renders the about page.
 * {@link loadAboutPage}
 *
 * @returns The filled about template.
 */
export default function AboutPage(): ReactElement {
  return <AboutPageTemplate {...loadAboutPage()} />;
}
