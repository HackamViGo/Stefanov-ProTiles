/**
 * @file calculator Offer output organism.
 */
"use client";

import type { ReactElement } from "react";
import { buildOfferToggleLabels } from "@/contracts/calculator/offerToggleLabels";
import { useCalculatorOutputSession } from "@/ui/hooks/calculator/session/calculatorSessionContext";
import { useMediaQuery } from "@/ui/hooks/site/useMediaQuery";
import { CalculatorFinalActions } from "../../molecules/calculator/CalculatorFinalActions";
import { OfferSummaryBody } from "../../molecules/calculator/offerSummaryBody";
import { OfferSummaryShell } from "../../molecules/calculator/offerSummaryShell";

const DESKTOP_MIN_WIDTH_MEDIA = "(min-width: 1024px)";

/**
 * Renders the live or final Offer from the shared calculator session.
 *
 * @returns The calculator Offer output or null outside an Offer view.
 */
export function CalculatorOffer(): ReactElement | null {
  const session = useCalculatorOutputSession();
  const isDesktop = useMediaQuery(DESKTOP_MIN_WIDTH_MEDIA);
  if (session.activeFlow === null) {
    return null;
  }
  if (session.isFinal) {
    const includedCount = session.estimate.lines.filter(
      (line) => line.group === "included",
    ).length;
    const afterCount = session.estimate.lines.filter(
      (line) => line.group === "after",
    ).length;
    return (
      <div className="calculator-layout calculator-layout--final">
        <div className="calculator-final__shell">
          <p className="calculator-final__ready">
            {session.finalLayout.readyBadgeBg}
          </p>
          <h1 className="calculator-final__title" id="calculator-final-heading">
            {session.activeFlow.finalBg.titleBg}
          </h1>
          <OfferSummaryShell
            estimate={session.estimate}
            finalMode
            footerActions={
              <CalculatorFinalActions
                flow={session.activeFlow}
                finalChannels={session.finalChannels}
                contactPhone={session.contactPhone}
                onInquiryAction={session.onInquiryAction}
                onRestartAction={session.onRestartAction}
              />
            }
          >
            <OfferSummaryBody
              estimate={session.estimate}
              badgeLabels={session.badgeLabels}
              moreLinesSuffixBg={session.moreLinesSuffixBg}
              finalMode
              groupLayout={isDesktop ? "static" : "accordion"}
              {...(isDesktop ? {} : { accordionOpen: false })}
              toggleLabels={buildOfferToggleLabels(
                session.finalLayout,
                includedCount,
                afterCount,
              )}
            />
          </OfferSummaryShell>
        </div>
      </div>
    );
  }
  return (
    <OfferSummaryShell estimate={session.estimate}>
      <OfferSummaryBody
        estimate={session.estimate}
        badgeLabels={session.badgeLabels}
        moreLinesSuffixBg={session.moreLinesSuffixBg}
        finalMode={false}
        groupLayout="static"
      />
    </OfferSummaryShell>
  );
}
