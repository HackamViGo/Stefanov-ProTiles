/**
 * @file client inquiry form posting to the API door.
 */
"use client";

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { calculatorBranchToServiceCategory } from "@/contracts/calculator/calculatorHandoff";
import type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";
import { useInquiryForm } from "@/ui/hooks/contacts/useInquiryForm";
import { InquiryFormFields } from "../../molecules/InquiryFormFields";

/**
 * Renders the inquiry form.
 *
 * @param props - Service categories and field labels from Logic.
 */
export function InquiryForm(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryFormLabels;
  serviceHintBg?: string;
}): ReactElement {
  const {
    submitting,
    success,
    formError,
    fieldErrors,
    handleSubmit,
    calculatorHandoff,
  } = useInquiryForm(props.labels);
  const defaultServiceCategory =
    calculatorHandoff !== undefined
      ? calculatorBranchToServiceCategory(calculatorHandoff.branchId)
      : undefined;

  return (
    <form className="inquiry-form" onSubmit={handleSubmit} noValidate>
      <InquiryFormFields
        serviceCategories={props.serviceCategories}
        labels={props.labels}
        fieldErrors={fieldErrors}
        {...(defaultServiceCategory !== undefined
          ? { defaultServiceCategory }
          : {})}
        {...(calculatorHandoff !== undefined ? { calculatorHandoff } : {})}
        {...(props.serviceHintBg !== undefined
          ? {
              serviceHintBg: props.serviceHintBg,
              fromCalculator: calculatorHandoff !== undefined,
            }
          : {})}
      />
      {formError ? <p className="inquiry-form__error">{formError}</p> : null}
      {success ? <p className="inquiry-form__success">{success}</p> : null}
      <Button
        type="submit"
        className="inquiry-form__submit"
        variant="primary"
        isCta={true}
        disabled={submitting}
      >
        {submitting ? props.labels.submittingLabel : props.labels.submitLabel}
      </Button>
    </form>
  );
}
