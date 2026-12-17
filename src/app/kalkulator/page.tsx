/**
 * @file calculator hub route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildCalculatorMetadata } from "@/logic/site/buildRouteMetadata";
import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import { PickerTemplate } from "@/ui/components/templates/calculator/PickerTemplate";

/** Document title for the calculator hub. */
export function generateMetadata(): Metadata {
  return buildCalculatorMetadata(SITE_PATHS.calculator);
}

/**
 * Renders the calculator category picker hub.
 */
export default function CalculatorPage(): ReactElement {
  const hub = loadCalculatorHubPage();
  return <PickerTemplate page={hub.page} tariffVersion={hub.tariffVersion} />;
}
