/**
 * @file contacts page layout.
 */

import { Suspense, type ReactElement } from "react";
import type { ContactsPageViewModel } from "@/contracts/contacts/contactsPage";
import { ContactsPageLayout } from "../../organisms/contacts/ContactsPageLayout";
import { InquiryForm } from "../../organisms/contacts/InquiryForm";
import { InquiryOfferSummary } from "../../organisms/contacts/InquiryOfferSummary";
import { HandoffSteps } from "../../molecules/HandoffSteps";
import { PageHero } from "../../organisms/shared/PageHero";
import { Button } from "../../atoms/Button";

/**
 * Arranges the contacts hero with channels and the inquiry form.
 *
 * @param props - Contacts page view model from Logic.
 */
export function ContactsPageTemplate(
  props: ContactsPageViewModel,
): ReactElement {
  const handoff = props.handoff;
  const form = (
    <>
      <Suspense fallback={null}>
        <InquiryForm
          serviceCategories={props.serviceCategories}
          labels={props.form}
          {...(handoff !== undefined
            ? { serviceHintBg: handoff.serviceHintBg }
            : {})}
        />
      </Suspense>
      {handoff === undefined ? (
        <p className="inquiry-form__quick-estimate">
          <Button href="/calculator" variant="text">
            {props.quickEstimateLabelBg}
          </Button>
        </p>
      ) : null}
    </>
  );

  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ContactsPageLayout
        channels={props.channels}
        form={form}
        {...(handoff !== undefined
          ? {
              progress: <HandoffSteps steps={handoff.steps} />,
              offer: <InquiryOfferSummary handoff={handoff} />,
            }
          : {})}
      />
    </>
  );
}
