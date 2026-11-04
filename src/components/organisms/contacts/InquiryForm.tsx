/**
 * @file UI-LOGIC-DATA.md — client inquiry form posting to the API door.
 */
"use client";

import type { FormEvent, ReactElement } from "react";
import { Button } from "../../atoms/Button";
import {
  useInquiryForm,
  type InquiryFormLabels,
} from "../../../hooks/useInquiryForm";

function fieldErrorMessage(
  fieldErrors: Record<string, string>,
  name: string,
  labels: InquiryFormLabels,
): string | undefined {
  if (fieldErrors[name] !== "required") return undefined;
  return name === "consent" ? labels.consentError : labels.requiredError;
}

/**
 * Renders inquiry field groups.
 *
 * @param props - Labels, options, and validation messages.
 * @returns The inquiry field groups.
 */
function InquiryFormFields(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryFormLabels;
  fieldErrors: Record<string, string>;
}): ReactElement {
  return (
    <>
      <input
        type="text"
        name="companyWebsite"
        tabIndex={-1}
        autoComplete="off"
        className="sr-only"
        aria-hidden="true"
      />
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-name">{props.labels.nameLabel}</label>
        <input id="inquiry-name" name="name" type="text" autoComplete="name" />
        {fieldErrorMessage(props.fieldErrors, "name", props.labels) ? (
          <p className="inquiry-form__error">
            {fieldErrorMessage(props.fieldErrors, "name", props.labels)}
          </p>
        ) : null}
      </div>
      <div className="inquiry-form__field-row">
        <div className="inquiry-form__field">
          <label htmlFor="inquiry-phone">{props.labels.phoneLabel}</label>
          <input
            id="inquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
          />
          {fieldErrorMessage(props.fieldErrors, "phone", props.labels) ? (
            <p className="inquiry-form__error">
              {fieldErrorMessage(props.fieldErrors, "phone", props.labels)}
            </p>
          ) : null}
        </div>
        <div className="inquiry-form__field">
          <label htmlFor="inquiry-email">{props.labels.emailLabel}</label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            autoComplete="email"
          />
          {fieldErrorMessage(props.fieldErrors, "email", props.labels) ? (
            <p className="inquiry-form__error">
              {fieldErrorMessage(props.fieldErrors, "email", props.labels)}
            </p>
          ) : null}
        </div>
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-service">{props.labels.serviceLabel}</label>
        <select id="inquiry-service" name="serviceCategory" defaultValue="">
          <option value="" disabled>
            —
          </option>
          {props.serviceCategories.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-location">{props.labels.locationLabel}</label>
        <input id="inquiry-location" name="location" type="text" />
        {fieldErrorMessage(props.fieldErrors, "location", props.labels) ? (
          <p className="inquiry-form__error">
            {fieldErrorMessage(props.fieldErrors, "location", props.labels)}
          </p>
        ) : null}
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-message">{props.labels.messageLabel}</label>
        <textarea id="inquiry-message" name="message" rows={5} />
        {fieldErrorMessage(props.fieldErrors, "message", props.labels) ? (
          <p className="inquiry-form__error">
            {fieldErrorMessage(props.fieldErrors, "message", props.labels)}
          </p>
        ) : null}
      </div>
      <div className="inquiry-form__field inquiry-form__field--checkbox">
        <input id="inquiry-consent" name="consent" type="checkbox" />
        <label htmlFor="inquiry-consent">{props.labels.consentLabel}</label>
        {fieldErrorMessage(props.fieldErrors, "consent", props.labels) ? (
          <p className="inquiry-form__error">
            {fieldErrorMessage(props.fieldErrors, "consent", props.labels)}
          </p>
        ) : null}
      </div>
    </>
  );
}

/**
 * Renders the inquiry form.
 *
 * @param props - Labels and service category options from Data.
 * @returns The inquiry form organism.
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
        {submitting ? "…" : props.labels.submitLabel}
      </Button>
    </form>
  );
}
