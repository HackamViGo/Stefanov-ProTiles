/**
 * @file direct phone, email, and service area block (K2-1).
 */

import type { ReactElement } from "react";
import type { ContactsChannelsViewModel } from "@/contracts/contacts/contactsPage";
import { formatDisplayPhone } from "@/contracts/contacts/contactChannels";
import { ContactButton } from "../../molecules/ContactButton";

/**
 * Renders optional public contact channels and service area copy.
 *
 * @param props - Channels and labels from Logic.
 * @returns The details block with service area, or null when no channel is set.
 */
export function ContactDetails(
  props: ContactsChannelsViewModel,
): ReactElement | null {
  const phone = props.phone;
  const email = props.email;
  if (phone === null && email === null) {
    return null;
  }
  return (
    <div className="contact-details">
      <h2 className="contact-details__title">{props.title}</h2>
      <ul className="contact-details__list">
        {phone !== null ? (
          <li className="contact-details__item">
            <span className="contact-details__label">{props.phoneLabel}</span>
            <span className="contact-details__value">
              {formatDisplayPhone(phone)}
            </span>
            <ContactButton
              kind="call"
              label={props.callButtonLabel}
              phone={phone}
            />
          </li>
        ) : null}
        {email !== null ? (
          <li className="contact-details__item">
            <span className="contact-details__label">{props.emailLabel}</span>
            <span className="contact-details__value">{email}</span>
            <ContactButton
              kind="mail"
              label={props.mailButtonLabel}
              email={email}
            />
          </li>
        ) : null}
      </ul>
      <p className="contact-details__area">{props.serviceAreaLine}</p>
    </div>
  );
}
