/**
 * @file final-screen direct contact channels (Q9).
 */
"use client";

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";

/**
 * WhatsApp, Viber, and phone actions beside the inquiry form CTA.
 *
 * @param props - Channel labels, disabled state, and click handlers.
 */
export function ContactChooser(props: {
  whatsAppLabelBg: string;
  viberLabelBg: string;
  phoneLabelBg: string;
  disabled: boolean;
  onWhatsApp: () => void;
  onViber: () => void;
  onPhone: () => void;
}): ReactElement {
  return (
    <div className="calculator-final__channels">
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onWhatsApp}
      >
        {props.whatsAppLabelBg}
      </Button>
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onViber}
      >
        {props.viberLabelBg}
      </Button>
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onPhone}
      >
        {props.phoneLabelBg}
      </Button>
    </div>
  );
}
