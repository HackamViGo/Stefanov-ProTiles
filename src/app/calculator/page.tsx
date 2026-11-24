/**
 * @file calculator route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalculatorPageTemplate } from "@/ui/components/templates/calculator/CalculatorPageTemplate";
import { sanitizeCalculatorCategory } from "@/logic/calculator/sanitizeCalculatorCategory";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadCalculatorPage } from "@/logic/calculator/loadCalculatorPage";

/** Supplies the document title for the calculator page. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("calculator") };
}

type CalculatorPageProps = {
  searchParams: Promise<{ category?: string }>;
};

/**
 * Renders the calculator page.
 *
 * @param props - Next.js route props including search params.
 */
export default async function CalculatorPage(
  props: CalculatorPageProps,
): Promise<ReactElement> {
  const searchParams = await props.searchParams;
  const rawCategory = searchParams.category;
  const category = sanitizeCalculatorCategory(rawCategory);
  if (rawCategory !== undefined && category === undefined) {
    redirect("/calculator");
  }
  const page = loadCalculatorPage();
  return (
    <CalculatorPageTemplate
      {...page}
      {...(category !== undefined ? { initialBranch: category } : {})}
    />
  );
}
