/**
 * @file trusted calculator offer card on the contacts page.
 */
"use client";

import type { ReactElement } from "react";
import type { ContactsHandoffViewModel } from "@/contracts/contacts/contactsHandoff";
import { OfferPanel } from "@/ui/components/molecules/calculator/OfferPanel";
import { Button } from "@/ui/components/atoms/Button";
import { useMediaQuery } from "@/ui/hooks/site/useMediaQuery";

const OFFER_DETAILS_MEDIA = "(min-width: 960px)";

/**
 * Renders the server-recomputed offer summary beside the inquiry form.
 *
 * @param props - Hand-off view model from Logic.
 */
export function InquiryOfferSummary(props: {
  handoff: ContactsHandoffViewModel;
}): ReactElement {
  const isDesktop = useMediaQuery(OFFER_DETAILS_MEDIA);
  const { handoff } = props;
  return (
    <aside
      className="inquiry-offer"
      aria-labelledby="inquiry-offer-heading"
      data-inquiry-handoff-attached="true"
      data-inquiry-handoff-badge={handoff.badgeBg}
    >
      <h2 id="inquiry-offer-heading" className="inquiry-offer__title">
        {handoff.branchTitleBg}
      </h2>
      {handoff.estimate.totalLabelBg !== undefined ? (
        <div className="inquiry-offer__total">
          <span className="inquiry-offer__total-label">
            {handoff.totalLabelBg}
          </span>
          <span className="inquiry-offer__total-value" aria-live="polite">
            {handoff.estimate.totalLabelBg}
          </span>
        </div>
      ) : null}
      <details className="inquiry-offer__details" open={isDesktop}>
        <summary className="inquiry-offer__details-toggle">
          {handoff.detailsToggleBg}
        </summary>
        <OfferPanel
          estimate={handoff.estimate}
          badgeLabels={handoff.badgeLabels}
          moreLinesSuffixBg={handoff.moreLinesSuffixBg}
          embedded
          showFooter={false}
          groupLayout="static"
        />
      </details>
      <Button
        href={handoff.changeHref}
        variant="text"
        className="inquiry-offer__change"
      >
        {handoff.changeLabelBg}
      </Button>
    </aside>
  );
}
