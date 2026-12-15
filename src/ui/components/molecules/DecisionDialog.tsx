/**
 * @file confirm/cancel prompt: native dialog with two Button atoms.
 */
"use client";

import {
  useLayoutEffect,
  useRef,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
} from "react";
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
  onDismiss?: () => void;
  footer?: ReactNode;
}): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (props.open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.querySelector<HTMLButtonElement>(".button--primary")?.focus();
      return;
    }
    if (dialog.open) {
      dialog.close();
    }
  }, [props.open]);

  const handleDialogCancel = (
    event: SyntheticEvent<HTMLDialogElement>,
  ): void => {
    event.preventDefault();
    if (props.onDismiss !== undefined) {
      props.onDismiss();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="calculator-prompt"
      onCancel={handleDialogCancel}
    >
      <div className="calculator-prompt__panel">
        <h2 className="calculator-prompt__title">{props.title}</h2>
        <p className="calculator-prompt__body">{props.body}</p>
        <div className="calculator-prompt__actions button-row">
          <Button variant="primary" type="button" onClick={props.onConfirm}>
            {props.confirmLabel}
          </Button>
          <Button variant="secondary" type="button" onClick={props.onCancel}>
            {props.cancelLabel}
          </Button>
        </div>
        {props.footer}
      </div>
    </dialog>
  );
}
