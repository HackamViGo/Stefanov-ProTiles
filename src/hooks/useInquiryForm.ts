/**
 * @file UI-LOGIC-DATA.md — client submit state for the inquiry form.
 */
"use client";

import { useState, type FormEvent } from "react";

export type InquiryFormLabels = {
  nameLabel: string;
  phoneLabel: string;
  emailLabel: string;
  serviceLabel: string;
  locationLabel: string;
  messageLabel: string;
  consentLabel: string;
  submitLabel: string;
  submittingLabel: string;
  servicePlaceholder: string;
  successMessage: string;
  notConfiguredMessage: string;
  requiredError: string;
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
