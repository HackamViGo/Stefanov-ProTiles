/**
 * @file UI-LOGIC-DATA.md — client inquiry form posting to the API door.
 */
"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { Button } from "../atoms/Button";

type InquiryLabels = {
  nameLabel: string;
  phoneLabel: string;
  emailLabel: string;
  serviceLabel: string;
  locationLabel: string;
  messageLabel: string;
  consentLabel: string;
  submitLabel: string;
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

function fieldErrorMessage(
  fieldErrors: Record<string, string>,
  name: string,
  labels: InquiryLabels,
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
  labels: InquiryLabels;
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
 * @returns The inquiry form molecule.
 */
export function InquiryForm(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryLabels;
}): ReactElement {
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
        setFormError(props.labels.notConfiguredMessage);
        return;
      }
      if (!response.ok) {
        setFieldErrors(json.fieldErrors ?? {});
        setFormError(props.labels.requiredError);
        return;
      }
      setSuccess(props.labels.successMessage);
      form.reset();
    } catch {
      setFormError(props.labels.requiredError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="inquiry-form"
      onSubmit={(event) => {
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
