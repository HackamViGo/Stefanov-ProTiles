/**
 * @file final-screen offer panel with responsive group layout.
 */
"use client";

import type { ReactElement, ReactNode } from "react";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type { CalculatorFinalLayoutCopy } from "@/contracts/calculator/calculatorPage";
import { buildOfferToggleLabels } from "@/contracts/calculator/offerToggleLabels";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";
import { OfferPanel } from "@/ui/components/molecules/calculator/OfferPanel";
import { useMediaQuery } from "@/ui/hooks/site/useMediaQuery";

const DESKTOP_MIN_WIDTH_MEDIA = "(min-width: 1024px)";

/**
 * Renders the final offer aside with desktop static or mobile accordion groups.
 *
 * @param props - Estimate, labels, and footer slot.
 */
export function CalculatorFinalOfferPanel(props: {
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  finalLayout: CalculatorFinalLayoutCopy;
  footerActions: ReactNode;
}): ReactElement {
  const isDesktop = useMediaQuery(DESKTOP_MIN_WIDTH_MEDIA);
  const includedCount = props.estimate.lines.filter(
    (line) => line.group === "included",
  ).length;
  const afterCount = props.estimate.lines.filter(
    (line) => line.group === "after",
  ).length;
  return (
    <OfferPanel
      estimate={props.estimate}
      badgeLabels={props.badgeLabels}
      moreLinesSuffixBg={props.moreLinesSuffixBg}
      finalMode
      footerActions={props.footerActions}
      groupLayout={isDesktop ? "static" : "accordion"}
      {...(isDesktop ? {} : { accordionOpen: false })}
      toggleLabels={buildOfferToggleLabels(
        props.finalLayout,
        includedCount,
        afterCount,
      )}
    />
  );
}
