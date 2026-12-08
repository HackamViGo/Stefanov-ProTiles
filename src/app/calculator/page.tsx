/**
 * @file calculator route placeholder until its SPEC section 12 build step.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ComingSoonTemplate } from "@/ui/components/templates/site/ComingSoonTemplate";
import {
  buildComingSoonMetadata,
  loadComingSoonPage,
} from "@/logic/site/loadComingSoonPage";

/** Document title; the placeholder is not indexed. */
export function generateMetadata(): Metadata {
  return buildComingSoonMetadata("calculator");
}

/**
 * Renders the placeholder hero.
 */
export default function CalculatorPage(): ReactElement {
  return <ComingSoonTemplate {...loadComingSoonPage("calculator")} />;
}
