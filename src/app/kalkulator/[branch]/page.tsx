/** @file calculator branch routes (`/kalkulator/banya`, …). */

import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CALCULATOR_URL_SEGMENTS,
  SITE_PATHS,
  calculatorIdFromSegment,
} from "@/contracts/site/siteRoutes";
import { buildCalculatorMetadata } from "@/logic/site/buildRouteMetadata";
import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import { loadCalculatorBranchPage } from "@/logic/calculator/loadCalculatorBranchPage";
import { BranchTemplate } from "@/ui/components/templates/calculator/BranchTemplate";

export const dynamicParams = false;

/**
 * Built branch slugs for static generation.
 *
 * @returns URL segments for each hub category marked available.
 */
export function generateStaticParams(): { branch: string }[] {
  const hub = loadCalculatorHubPage();
  return hub.page.categories
    .filter((category) => category.available !== false)
    .map((category) => {
      const branch = CALCULATOR_URL_SEGMENTS[category.id];
      if (branch === undefined) {
        throw new Error(`no URL segment for calculator id "${category.id}"`);
      }
      return { branch };
    });
}

/**
 * Metadata for calculator branch pages: noindex, canonical to the branch URL.
 *
 * @param props - Dynamic route params.
 */
export async function generateMetadata(props: {
  params: Promise<{ branch: string }>;
}): Promise<Metadata> {
  const { branch: segment } = await props.params;
  return buildCalculatorMetadata(`${SITE_PATHS.calculator}/${segment}`);
}

/**
 * Renders one calculator branch page when the hub marks it as available.
 *
 * @param props - Dynamic route params.
 */
export default async function CalculatorBranchPage(props: {
  params: Promise<{ branch: string }>;
}): Promise<ReactElement> {
  const { branch: segment } = await props.params;
  const branch = calculatorIdFromSegment(segment);
  const hub = loadCalculatorHubPage();
  const category = hub.page.categories.find((entry) => entry.id === branch);
  if (
    branch === undefined ||
    category === undefined ||
    category.available === false
  ) {
    notFound();
  }
  return <BranchTemplate {...loadCalculatorBranchPage(category.id)} />;
}
