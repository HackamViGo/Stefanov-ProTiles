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
  /** Optional hand-off summary beside or above the form (K4-4). */
  handoffBoard?: ReactNode;
  /** Set after client hand-off storage read (K4-1). */
  handoffHydration?: "none" | "loaded";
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
  const handoffClass =
    props.handoffBoard !== undefined ? " contact-layout--handoff" : "";
  const layoutClass = hasChannels
    ? `contact-layout${handoffClass}`
    : `contact-layout contact-layout--form-only${handoffClass}`;

  const formArea =
    props.handoffBoard !== undefined ? (
      <div className="contact-handoff-layout">
        <div className="contact-handoff-layout__board">
          {props.handoffBoard}
        </div>
        <div className="contact-handoff-layout__form">{props.form}</div>
      </div>
    ) : (
      props.form
    );

  const handoffState =
    props.handoffHydration !== undefined ? props.handoffHydration : undefined;

  return (
    <section
      className="section"
      {...(handoffState !== undefined
        ? { "data-handoff-state": handoffState }
        : {})}
    >
      <Container>
        <div className={layoutClass}>
          <div className="contact-layout__form">{formArea}</div>
          {hasChannels ? (
            <div className="contact-layout__details">{props.details}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
