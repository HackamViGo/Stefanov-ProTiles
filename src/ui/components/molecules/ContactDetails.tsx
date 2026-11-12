/**
 * @file direct phone and email sidebar.
 */

import type { ReactElement } from "react";

/**
 * Renders optional public contact channels.
 *
 * @param props - Channels and labels from Logic.
 * @returns Structured contact channels or null when every field is empty.
 */
export function ContactDetails(props: {
  email: string | null;
  phone: string | null;
  title: string;
  phoneLabel: string;
  emailLabel: string;
}): ReactElement | null {
  if (!props.email && !props.phone) return null;
  return (
    <div className="contact-details">
      <h2 className="contact-details__title">{props.title}</h2>
      <ul className="contact-details__list">
        {props.phone ? (
          <li>
            <span className="contact-details__label">{props.phoneLabel}</span>
            <a href={`tel:${props.phone.replace(/\s/g, "")}`}>{props.phone}</a>
          </li>
        ) : null}
        {props.email ? (
          <li>
            <span className="contact-details__label">{props.emailLabel}</span>
            <a href={`mailto:${props.email}`}>{props.email}</a>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
