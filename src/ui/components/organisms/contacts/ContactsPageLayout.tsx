/**
 * @file contacts layout with channel sidebar and form slot.
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import { ContactDetails } from "../../molecules/ContactDetails";

/** Contact channels beside a form slot for the contacts page. */
export type ContactsPageLayoutProps = {
  /** Channel values and labels from Logic. */
  channels: {
    email: string | null;
    phone: string | null;
    title: string;
    phoneLabel: string;
    emailLabel: string;
  };
  /** Inquiry form node supplied by the template. */
  form: ReactNode;
  /** Progress steps when a calculator offer is attached. */
  progress?: ReactNode;
  /** Server-trusted offer summary. */
  offer?: ReactNode;
};

/**
 * Renders contact channels beside a form slot supplied by the template.
 *
 * @param props - Channel data, optional offer, and form slot content.
 */
export function ContactsPageLayout(
  props: ContactsPageLayoutProps,
): ReactElement {
  const hasChannels = Boolean(props.channels.email || props.channels.phone);
  const hasOffer = props.offer !== undefined;
  const layoutClass = hasOffer
    ? "contact-layout contact-layout--with-offer"
    : hasChannels
      ? "contact-layout"
      : "contact-layout contact-layout--form-only";

  return (
    <section className="section">
      <Container>
        <div className={layoutClass}>
          {hasOffer && props.progress !== undefined ? (
            <div className="contact-layout__progress">{props.progress}</div>
          ) : null}
          {hasOffer ? (
            <div className="contact-layout__offer">{props.offer}</div>
          ) : null}
          <div className="contact-layout__form">{props.form}</div>
          {hasChannels ? (
            <div className="contact-layout__details">
              <ContactDetails {...props.channels} />
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
