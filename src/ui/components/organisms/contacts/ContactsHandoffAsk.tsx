/**
 * @file dialog that asks whether to show the saved calculation (K4-1).
 */
"use client";

import type { ReactElement } from "react";
import type { ContactsHandoffAskCopy } from "@/contracts/contacts/contactsHandoffAskCopy";
import { DecisionDialog } from "../../molecules/DecisionDialog";

/**
 * Asks the visitor to show or skip the saved calculation.
 *
 * @param props - Open flag, copy from contacts.json and the two answers.
 */
export function ContactsHandoffAsk(props: {
  open: boolean;
  copy: ContactsHandoffAskCopy;
  onShow: () => void;
  onSkip: () => void;
}): ReactElement {
  return (
    <DecisionDialog
      open={props.open}
      title={props.copy.titleBg}
      body={props.copy.bodyBg}
      confirmLabel={props.copy.showLabelBg}
      cancelLabel={props.copy.skipLabelBg}
      onConfirm={props.onShow}
      onCancel={props.onSkip}
      onDismiss={props.onSkip}
      footer={<p className="calculator-prompt__note">{props.copy.noteBg}</p>}
    />
  );
}
