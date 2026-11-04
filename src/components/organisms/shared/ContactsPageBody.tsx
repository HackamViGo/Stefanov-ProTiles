/**
 * @file UI-LOGIC-DATA.md — contacts layout with form and optional channels.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { ContactDetails } from "../../molecules/ContactDetails";
import { InquiryForm } from "../../molecules/InquiryForm";

/**
 * Renders the contact layout section.
 *
 * @param props - Channels, form copy, and service options.
 * @returns The contacts page body organism.
 */
export function ContactsPageBody(props: {
  channels: { email: string | null; phone: string | null };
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
  );
}
