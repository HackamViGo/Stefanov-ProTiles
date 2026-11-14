/**
 * @file client inquiry form state, validation, and API post.
 */
"use client";

import { useMemo, useState, useCallback, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import { parseCalculatorHandoff } from "@/contracts/calculator/calculatorHandoff";
import { parseInquiryApiResponse } from "@/contracts/contacts/inquiryApiResponse";
import type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";

export type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";

/**
 * Posts JSON to the inquiry API route.
 *
 * @param body - Serialized inquiry fields.
 * @returns HTTP ok flag, status, and optional API message or field errors.
 */
async function postInquiryJson(body: Record<string, unknown>): Promise<{
  ok: boolean;
  status: number;
  message?: string;
  fieldErrors?: Record<string, string>;
}> {
  const response = await fetch("/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = parseInquiryApiResponse(await response.json());
  return {
    ok: response.ok,
    status: response.status,
    ...(json.message !== undefined ? { message: json.message } : {}),
    ...(json.fieldErrors !== undefined
      ? { fieldErrors: json.fieldErrors }
      : {}),
  };
}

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
    calculatorBranch: formEntryString(data.get("calculatorBranch")),
    calculatorAnswersJson: formEntryString(data.get("calculatorAnswersJson")),
    calculatorClientTotal: formEntryString(data.get("calculatorClientTotal")),
  };
}

/**
 * Validates and posts one inquiry form submission.
 *
 * @param event - Native form submit event.
 * @param labels - User-facing error and success copy.
 * @param setters - React state updaters for the form organism.
 */
async function submitInquiryForm(
  event: SubmitEvent<HTMLFormElement>,
  labels: InquiryFormLabels,
  setters: {
    setSubmitting: (value: boolean) => void;
    setFormError: (value: string | null) => void;
    setSuccess: (value: string | null) => void;
    setFieldErrors: (value: Record<string, string>) => void;
  },
): Promise<void> {
  event.preventDefault();
  setters.setSubmitting(true);
  setters.setFormError(null);
  setters.setSuccess(null);
  setters.setFieldErrors({});
  const form = event.currentTarget;
  try {
    const formData = readInquiryFormData(form);
    const body = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      serviceCategory: formData.serviceCategory,
      location: formData.location,
      message: formData.message,
      consent: formData.consent,
      companyWebsite: formData.companyWebsite,
      ...(formData.calculatorBranch !== ""
        ? { calculatorBranch: formData.calculatorBranch }
        : {}),
      ...(formData.calculatorAnswersJson !== ""
        ? { calculatorAnswersJson: formData.calculatorAnswersJson }
        : {}),
      ...(formData.calculatorClientTotal !== ""
        ? { calculatorClientTotal: formData.calculatorClientTotal }
        : {}),
    };
    const response = await postInquiryJson(body);
    if (response.status === 503 && response.message === "not_configured") {
      setters.setFormError(labels.notConfiguredMessage);
      return;
    }
    if (!response.ok) {
      const fieldErrors = response.fieldErrors ?? {};
      setters.setFieldErrors(fieldErrors);
      const hasFieldErrors = Object.keys(fieldErrors).length > 0;
      setters.setFormError(hasFieldErrors ? null : labels.requiredError);
      return;
    }
    setters.setSuccess(labels.successMessage);
    form.reset();
  } catch {
    setters.setFormError(labels.requiredError);
  } finally {
    setters.setSubmitting(false);
  }
}

/**
 * Holds inquiry form submit state and posts to the API door.
 *
 * @param labels - Field and validation copy from Data.
 * @returns Submit state, errors, and calculator handoff from the URL.
 */
export function useInquiryForm(labels: InquiryFormLabels) {
  const searchParams = useSearchParams();
  const calculatorHandoff = useMemo(
    () => parseCalculatorHandoff(searchParams),
    [searchParams],
  );
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>): void => {
      submitInquiryForm(event, labels, {
        setSubmitting,
        setFormError,
        setSuccess,
        setFieldErrors,
      }).catch(() => {
        setFormError(labels.requiredError);
        setSubmitting(false);
      });
    },
    [labels],
  );

  return {
    submitting,
    success,
    formError,
    fieldErrors,
    handleSubmit,
    calculatorHandoff,
  };
}
