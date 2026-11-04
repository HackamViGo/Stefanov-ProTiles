/**
 * @file UI-LOGIC-DATA.md — dev-only preview of the home page.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePageTemplate } from "../../components/templates/HomePageTemplate";
import { loadHomePage } from "../../site/marketing/loadHomePage";

export const metadata: Metadata = {
  title: "Начало",
  robots: { index: false, follow: false },
};

/**
 * Shows the home page while the app is in development.
 * {@link loadHomePage} {@link notFound}
 *
 * @returns The filled home template.
 */
export default function DesignPage(): ReactElement {
  if (process.env.NODE_ENV !== "development") notFound();
  return <HomePageTemplate {...loadHomePage()} />;
}
