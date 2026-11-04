/**
 * @file UI-LOGIC-DATA.md — contacts page layout.
 */

import type { ReactElement } from "react";
import { Container } from "../atoms/Container";
import { ContactDetails } from "../molecules/ContactDetails";
import { InquiryForm } from "../organisms/contacts/InquiryForm";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the contacts hero with channels and the inquiry form.
 *
 * @param props - Hero, channels, and form copy from Logic.
 * @returns The contacts page template.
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
  const hasChannels = Boolean(props.channels.email || props.channels.phone);
  const layoutClass = hasChannels
    ? "contact-layout"
    : "contact-layout contact-layout--form-only";

  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <section className="section">
        <Container>
          <div className={layoutClass}>
            {hasChannels ? <ContactDetails {...props.channels} /> : null}
            <InquiryForm
              serviceCategories={props.serviceCategories}
              labels={props.form}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
