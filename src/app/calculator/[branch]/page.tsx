/** @file calculator branch routes (`/calculator/bathroom`, …). */

import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { BranchDocument } from "@/contracts/calculator/types";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import { loadCalculatorBranchPage } from "@/logic/calculator/loadCalculatorBranchPage";
import { BranchTemplate } from "@/ui/components/templates/calculator/BranchTemplate";

export const dynamicParams = false;

/**
 * Built branch slugs for static generation.
 *
 * @returns Params for each hub category marked available.
 */
export function generateStaticParams(): { branch: BranchDocument["id"] }[] {
  const hub = loadCalculatorHubPage();
  return hub.page.categories
    .filter((category) => category.available !== false)
    .map((category) => ({ branch: category.id }));
}

/** Document title for calculator branch pages. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("calculator") };
}

/**
 * Renders one calculator branch page when the hub marks it as available.
 *
 * @param props - Dynamic route params.
 */
export default async function CalculatorBranchPage(props: {
  params: Promise<{ branch: string }>;
}): Promise<ReactElement> {
  const { branch } = await props.params;
  const hub = loadCalculatorHubPage();
  const category = hub.page.categories.find((entry) => entry.id === branch);
  if (category === undefined || category.available === false) {
    notFound();
  }
  return <BranchTemplate {...loadCalculatorBranchPage(category.id)} />;
}
