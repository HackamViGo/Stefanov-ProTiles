/**
 * @file confirm/cancel prompt: native dialog with two Button atoms.
 */

import type { ReactElement } from "react";
import { Button } from "../atoms/Button";

/**
 * Modal confirmation with primary (yes) and secondary (no) actions.
 *
 * @param props - Open state, copy, and action handlers from the parent.
 */
export function DecisionDialog(props: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}): ReactElement {
  return (
    <dialog className="calculator-prompt" open={props.open}>
      <div className="calculator-prompt__panel">
        <h2 className="calculator-prompt__title">{props.title}</h2>
        <p className="calculator-prompt__body">{props.body}</p>
        <div className="calculator-prompt__actions">
          <Button variant="primary" type="button" onClick={props.onConfirm}>
            {props.confirmLabel}
          </Button>
          <Button variant="secondary" type="button" onClick={props.onCancel}>
            {props.cancelLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
