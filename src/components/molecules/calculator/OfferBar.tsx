/**
 * @file mobile jump bar to offer summary.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";

/**
 * Mobile offer shortcut when the panel is off-screen.
 *
 * @param props - Total label and jump action.
 * @returns Mobile bar or null when hidden.
 */
export function OfferBar(props: {
  totalLabel: string;
  jumpLabelBg: string;
  hidden: boolean;
  onJump: () => void;
}): ReactElement | null {
  if (props.hidden) {
    return null;
  }
  return (
    <div className="calculator-offer-bar">
      <span className="calculator-offer-bar__total">{props.totalLabel}</span>
      <Button variant="secondary" type="button" onClick={props.onJump}>
        {props.jumpLabelBg}
      </Button>
    </div>
  );
}
