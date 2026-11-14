/**
 * @file global not-found route in site chrome.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { NotFoundTemplate } from "@/ui/components/templates/site/NotFoundTemplate";
import { loadNotFoundPageAction } from "./home/actions";

const notFound = loadNotFoundPageAction();

/** Document title for HTTP 404 responses. */
export const metadata: Metadata = {
  title: notFound.title,
  robots: { index: false, follow: true },
};

/**
 * Renders the branded not-found page.
 */
export default function NotFoundPage(): ReactElement {
  return <NotFoundTemplate {...notFound} />;
}
