/**
 * @file confirm/cancel prompt: native dialog with two Button atoms.
 */
"use client";

import {
  useLayoutEffect,
  useId,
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
  /** Optional heading; without it the body is the dialog label. */
  title?: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  onDismiss?: () => void;
  footer?: ReactNode;
}): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const labelId = useId();
  const hasTitle = props.title !== undefined;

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
      aria-labelledby={labelId}
      onCancel={handleDialogCancel}
    >
      <div className="calculator-prompt__panel">
        {hasTitle ? (
          <h2 id={labelId} className="calculator-prompt__title">
            {props.title}
          </h2>
        ) : null}
        <p
          id={hasTitle ? undefined : labelId}
          className={
            hasTitle
              ? "calculator-prompt__body"
              : "calculator-prompt__body calculator-prompt__body--lead"
          }
        >
          {props.body}
        </p>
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
