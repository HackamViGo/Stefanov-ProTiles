/**
 * @file dialog copy block `handoffAsk` in contacts.json (K4-1, K5-1).
 */

/** `handoffAsk` object in content/contacts/contacts.json. */
export type ContactsHandoffAskCopy = {
  /** Dialog title. */
  titleBg: string;
  /** Dialog body. */
  bodyBg: string;
  /** Confirm button: show the saved calculation. */
  showLabelBg: string;
  /** Cancel button: continue with the plain page. */
  skipLabelBg: string;
  /** Small muted note under the buttons: where the calculation is kept. */
  noteBg: string;
};
