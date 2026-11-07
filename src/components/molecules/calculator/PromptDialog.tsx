/**
 * @file modal dialog for step prompts (I11).
 */
"use client";

import { useEffect, useRef, type ReactElement } from "react";
import type { PromptDefinition } from "@/contracts/calculator/flow";
import { Button } from "../../atoms/Button";

/**
 * Modal for step prompts (debris I11).
 *
 * @param props - Prompt copy and answer callbacks.
 * @returns Dialog element or empty closed shell.
 */
export function PromptDialog(props: {
  prompt: PromptDefinition | null;
  onAnswer: (answer: "yes" | "no") => void;
  onDismiss: () => void;
}): ReactElement | null {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (props.prompt !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
      titleRef.current?.focus();
      return;
    }
    if (dialog.open) {
      dialog.close();
    }
  }, [props.prompt]);

  if (props.prompt === null) {
    return (
      <dialog ref={dialogRef} className="calculator-prompt" aria-hidden>
        <div className="calculator-prompt__panel" />
      </dialog>
    );
  }

  const { prompt } = props;

  return (
    <dialog
      ref={dialogRef}
      className="calculator-prompt"
      onCancel={(event) => {
        event.preventDefault();
        props.onDismiss();
      }}
    >
      <div className="calculator-prompt__panel">
        <h2 ref={titleRef} className="calculator-prompt__title" tabIndex={-1}>
          {prompt.titleBg}
        </h2>
        <p className="calculator-prompt__body">{prompt.bodyBg}</p>
        <div className="calculator-prompt__actions">
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              props.onAnswer("yes");
            }}
          >
            {prompt.yesBg}
          </Button>
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              props.onAnswer("no");
            }}
          >
            {prompt.noBg}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
