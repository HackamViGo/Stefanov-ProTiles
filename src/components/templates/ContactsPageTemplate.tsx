/**
 * @file UI-LOGIC-DATA.md — contacts page layout.
 */

import type { ReactElement } from "react";
import { ContactsPageLayout } from "../organisms/contacts/ContactsPageLayout";
import { InquiryForm } from "../organisms/contacts/InquiryForm";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the contacts hero with channels and the inquiry form.
 */
export function ContactsPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  channels: {
    email: string | null;
    phone: string | null;
    title: string;
    phoneLabel: string;
    emailLabel: string;
  };
  serviceCategories: { value: string; label: string }[];
  form: {
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    serviceLabel: string;
    locationLabel: string;
    messageLabel: string;
    consentLabel: string;
    submitLabel: string;
    successMessage: string;
    notConfiguredMessage: string;
    requiredError: string;
    consentError: string;
  };
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ContactsPageLayout
        channels={props.channels}
        form={
          <InquiryForm
            serviceCategories={props.serviceCategories}
            labels={props.form}
          />
        }
      />
    </>
  );
}
