/**
 * @file contacts layout with channel sidebar and form slot.
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import type { ContactsChannelsViewModel } from "@/contracts/contacts/contactsPage";

/** Contact channels beside a form slot for the contacts page. */
export type ContactsPageLayoutProps = {
  /** Channel values for layout width (K2-1). */
  channels: ContactsChannelsViewModel;
  /** Contact form node supplied by the template. */
  form: ReactNode;
  /** Details block supplied by the template. */
  details: ReactNode;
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
          <div className="contact-layout__form">{props.form}</div>
          {hasChannels ? (
            <div className="contact-layout__details">{props.details}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
