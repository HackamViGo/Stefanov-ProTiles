/**
 * @file opens the prefilled inquiry mail in the right program (K3-1).
 */

import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  type MailDraft,
} from "@/contracts/contacts/contactChannels";

/** The two browser actions the opener may take. */
export type MailOpener = {
  /** Opens a URL in a new tab. */
  open: (url: string, target: string, features: string) => unknown;
  /** Navigates the current tab. */
  assign: (url: string) => void;
};

/**
 * Opens Gmail web compose in a new tab on a fine pointer, or a `mailto:` link
 * on a coarse pointer.
 *
 * @param email - Recipient address.
 * @param draft - Prefilled subject and body.
 * @param coarse - True on touch-first devices.
 * @param opener - Browser actions, injected for tests.
 */
export function openInquiryMail(
  email: string,
  draft: MailDraft,
  coarse: boolean,
  opener: MailOpener,
): void {
  if (coarse) {
    opener.assign(buildMailtoUrl(email, draft));
    return;
  }
  opener.open(buildGmailComposeUrl(email, draft), "_blank", "noopener");
}
