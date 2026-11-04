/**
 * @file DESIGN-SYSTEM.md — direct phone and email sidebar.
 */

import type { ReactElement } from "react";

/**
 * Renders optional public contact channels.
 *
 * @param props - Email and phone from Logic.
 * @returns The contact details molecule or null.
 */
export function ContactDetails(props: {
  email: string | null;
  phone: string | null;
}): ReactElement | null {
  if (!props.email && !props.phone) return null;
  return (
    <div className="contact-details">
      <h2 className="contact-details__title">Директен контакт</h2>
      <ul className="contact-details__list">
        {props.phone ? (
          <li>
            <span className="contact-details__label">Телефон</span>
            <a href={`tel:${props.phone.replace(/\s/g, "")}`}>{props.phone}</a>
          </li>
        ) : null}
        {props.email ? (
          <li>
            <span className="contact-details__label">Имейл</span>
            <a href={`mailto:${props.email}`}>{props.email}</a>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
