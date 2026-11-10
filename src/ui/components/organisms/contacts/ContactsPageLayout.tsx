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
};

/**
 * Renders contact channels beside a form slot supplied by the template.
 *
 * @param props - Channel data and form slot content.
 */
export function ContactsPageLayout(
  props: ContactsPageLayoutProps,
): ReactElement {
  const hasChannels = Boolean(props.channels.email || props.channels.phone);
  const layoutClass = hasChannels
    ? "contact-layout"
    : "contact-layout contact-layout--form-only";

  return (
    <section className="section">
      <Container>
        <div className={layoutClass}>
          {hasChannels ? <ContactDetails {...props.channels} /> : null}
          {props.form}
        </div>
      </Container>
    </section>
  );
}
