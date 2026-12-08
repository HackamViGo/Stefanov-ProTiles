/**
 * @file client contact form state and local validation (K2-3, K3-1, K3-2).
 */
"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import type { ContactFormLabels } from "@/contracts/contacts/contactFormLabels";
import { validateContactFormRequired } from "@/contracts/contacts/validateContactForm";

function formEntryString(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function readContactFormValues(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    name: formEntryString(data.get("name")),
    phone: formEntryString(data.get("phone")),
    consent: data.get("consent") === "on",
  };
}

/**
 * Holds contact form submit state; no network (K3-1).
 *
 * @param labels - Field and validation copy from Data.
 * @returns Errors, unavailable message, and submit handler.
 */
export function useContactForm(labels: ContactFormLabels) {
  const [unavailableMessage, setUnavailableMessage] = useState<string | null>(
    null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>): void => {
      event.preventDefault();
      setUnavailableMessage(null);
      const form = event.currentTarget;
      const values = readContactFormValues(form);
      const errors = validateContactFormRequired(values);
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) {
        return;
      }
      setUnavailableMessage(labels.submitUnavailableBg);
    },
    [labels],
  );

  return {
    unavailableMessage,
    fieldErrors,
    handleSubmit,
  };
}
