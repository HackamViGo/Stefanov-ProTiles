/**
 * @file call or mail contact action with icon (K2-4, K2-5).
 */
"use client";

import type { ReactElement } from "react";
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildTelHrefFromPhone,
  formatDisplayPhone,
} from "@/contracts/contacts/contactChannels";
import { Button } from "../atoms/Button";
import { useCoarsePointer } from "@/ui/hooks/shared/useCoarsePointer";
import { useContactCallBubble } from "@/ui/hooks/shared/useContactCallBubble";

function ContactButtonIcon(props: { kind: "call" | "mail" }): ReactElement {
  if (props.kind === "call") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M6.6 10.8c1.5 3.1 3.5 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.3 21 3 13.7 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8Z"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5L4 8V6l8 5 8-5v2Z"
      />
    </svg>
  );
}

function joinClass(base: string, extra: string | undefined): string {
  return extra === undefined ? base : `${base} ${extra}`;
}

function CallContactButton(props: {
  phone: string;
  label: string;
  className?: string | undefined;
  iconOnly?: boolean | undefined;
  accessibleLabel?: string | undefined;
}): ReactElement {
  const coarse = useCoarsePointer();
  const telHref = buildTelHrefFromPhone(props.phone);
  const display = formatDisplayPhone(props.phone);
  const { open, toggle, rootRef } = useContactCallBubble();

  if (props.iconOnly === true) {
    return (
      <Button
        href={telHref}
        variant="secondary"
        className={joinClass(
          "contact-button contact-button--icon",
          props.className,
        )}
        aria-label={props.label}
      >
        <ContactButtonIcon kind="call" />
      </Button>
    );
  }

  if (coarse) {
    return (
      <Button
        href={telHref}
        variant="secondary"
        className={joinClass("contact-button", props.className)}
        aria-label={props.accessibleLabel}
      >
        <ContactButtonIcon kind="call" />
        <span className="contact-button__label">{props.label}</span>
      </Button>
    );
  }

  return (
    <div
      className={joinClass("contact-button-wrap", props.className)}
      ref={rootRef}
    >
      <Button
        type="button"
        variant="secondary"
        className="contact-button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={props.accessibleLabel}
      >
        <ContactButtonIcon kind="call" />
        <span className="contact-button__label">{props.label}</span>
      </Button>
      {open ? (
        <div className="contact-button__bubble" role="status">
          {display}
        </div>
      ) : null}
    </div>
  );
}

function MailContactButton(props: {
  email: string;
  label: string;
  className?: string | undefined;
}): ReactElement {
  const coarse = useCoarsePointer();
  if (coarse) {
    return (
      <Button
        href={buildMailtoUrl(props.email)}
        variant="secondary"
        className={joinClass("contact-button", props.className)}
      >
        <ContactButtonIcon kind="mail" />
        {props.label}
      </Button>
    );
  }
  return (
    <Button
      href={buildGmailComposeUrl(props.email)}
      variant="secondary"
      className={joinClass("contact-button", props.className)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <ContactButtonIcon kind="mail" />
      {props.label}
    </Button>
  );
}

/**
 * Renders one call or mail contact action.
 *
 * @param props - Channel kind, value, Bulgarian label, optional class name,
 *   icon-only call flag, and an optional accessible name that replaces the label.
 * @returns The button node or null when the channel value is missing.
 */
export function ContactButton(props: {
  kind: "call" | "mail";
  label: string;
  phone?: string;
  email?: string;
  className?: string | undefined;
  iconOnly?: boolean | undefined;
  accessibleLabel?: string | undefined;
}): ReactElement | null {
  if (props.kind === "call") {
    if (props.phone === undefined) {
      return null;
    }
    return (
      <CallContactButton
        phone={props.phone}
        label={props.label}
        className={props.className}
        iconOnly={props.iconOnly}
        accessibleLabel={props.accessibleLabel}
      />
    );
  }
  if (props.email === undefined) {
    return null;
  }
  return (
    <MailContactButton
      email={props.email}
      label={props.label}
      className={props.className}
    />
  );
}
