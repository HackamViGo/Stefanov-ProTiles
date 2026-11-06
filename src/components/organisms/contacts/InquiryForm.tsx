/**
 * @file client inquiry form posting to the API door.
 */
"use client";

import type { FormEvent, ReactElement } from "react";
import { Button } from "../../atoms/Button";
import {
  useInquiryForm,
  type InquiryFormLabels,
} from "../../../hooks/useInquiryForm";
import { InquiryFormFields } from "../../molecules/InquiryFormFields";

/**
 * Renders the inquiry form.
 *
 * @param props - Service categories and field labels from Logic.
 */
export function InquiryForm(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryFormLabels;
}): ReactElement {
  const { submitting, success, formError, fieldErrors, handleSubmit } =
    useInquiryForm(props.labels);

  return (
    <form
      className="inquiry-form"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        void handleSubmit(event);
      }}
      noValidate
    >
      <InquiryFormFields
        serviceCategories={props.serviceCategories}
        labels={props.labels}
        fieldErrors={fieldErrors}
      />
      {formError ? <p className="inquiry-form__error">{formError}</p> : null}
      {success ? <p className="inquiry-form__success">{success}</p> : null}
      <Button
        type="submit"
        className="inquiry-form__submit"
        variant="primary"
        isCta={true}
      >
        {submitting ? props.labels.submittingLabel : props.labels.submitLabel}
      </Button>
    </form>
  );
}
