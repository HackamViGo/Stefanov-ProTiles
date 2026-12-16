/**
 * @file dialog copy block `mailDialog` in contacts.json (K3-1, K5-1).
 */

/** `mailDialog` object in content/contacts/contacts.json. */
export type ContactsMailDialogCopy = {
  /** Dialog title: asks permission to open the mail program. */
  titleBg: string;
  /** Dialog body: the mail only fills the message, nothing is sent. */
  bodyBg: string;
  /** Confirm button: open the mail program. */
  confirmLabelBg: string;
  /** Cancel button. */
  cancelLabelBg: string;
  /** Bold line under the buttons: the site stores no email addresses. */
  strongNoteBg: string;
  /** Subject of the prefilled mail. */
  subjectBg: string;
};
