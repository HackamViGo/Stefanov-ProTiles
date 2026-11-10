/**
 * @file client submit state for the inquiry form.
 */
"use client";

import { useMemo, useState, useCallback, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { parseCalculatorHandoff } from "@/contracts/calculator/calculatorHandoff";
import type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";
import { submitInquiryForm } from "./useInquiryFormSubmit";

export type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";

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
    (event: FormEvent<HTMLFormElement>): void => {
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
