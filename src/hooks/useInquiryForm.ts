/**
 * @file client submit state for the inquiry form.
 */
"use client";

import { useState, type FormEvent } from "react";

/** Field and validation copy for the inquiry form organism. */
export type InquiryFormLabels = {
  /** Name field label. */
  nameLabel: string;
  /** Phone field label. */
  phoneLabel: string;
  /** Email field label. */
  emailLabel: string;
  /** Service category field label. */
  serviceLabel: string;
  /** Location field label. */
  locationLabel: string;
  /** Message field label. */
  messageLabel: string;
  /** Privacy consent checkbox label. */
  consentLabel: string;
  /** Submit button label when idle. */
  submitLabel: string;
  /** Submit button label while posting. */
  submittingLabel: string;
  /** Placeholder for the service select. */
  servicePlaceholder: string;
  /** Message shown after a successful submit. */
  successMessage: string;
  /** Message when the inquiry API is not configured. */
  notConfiguredMessage: string;
  /** Generic message for validation or transport errors. */
  requiredError: string;
  /** Message when consent is missing. */
  consentError: string;
};

function formEntryString(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function readInquiryFormData(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    name: formEntryString(data.get("name")),
    phone: formEntryString(data.get("phone")),
    email: formEntryString(data.get("email")),
    serviceCategory: formEntryString(data.get("serviceCategory")),
    location: formEntryString(data.get("location")),
    message: formEntryString(data.get("message")),
    consent: data.get("consent") === "on",
    companyWebsite: formEntryString(data.get("companyWebsite")),
  };
}

/**
 * Holds inquiry form submit state and posts to the API door.
 *
 * @param labels - Success and error copy from Data.
 * @returns State values and the submit handler for the form organism.
 */
export function useInquiryForm(labels: InquiryFormLabels) {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setSuccess(null);
    setFieldErrors({});
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(readInquiryFormData(form)),
      });
      const json = (await response.json()) as {
        message?: string;
        fieldErrors?: Record<string, string>;
      };
      if (response.status === 503 && json.message === "not_configured") {
        setFormError(labels.notConfiguredMessage);
        return;
      }
      if (!response.ok) {
        setFieldErrors(json.fieldErrors ?? {});
        setFormError(labels.requiredError);
        return;
      }
      setSuccess(labels.successMessage);
      form.reset();
    } catch {
      setFormError(labels.requiredError);
    } finally {
      setSubmitting(false);
    }
  }

  return {
    submitting,
    success,
    formError,
    fieldErrors,
    handleSubmit,
  };
}
