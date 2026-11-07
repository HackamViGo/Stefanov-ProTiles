/**
 * @file inquiry form field groups.
 */

import type { ReactElement } from "react";
import type { InquiryFormLabels } from "../../hooks/useInquiryForm";

function fieldError(
  fieldErrors: Record<string, string>,
  name: string,
  labels: InquiryFormLabels,
): string | undefined {
  if (fieldErrors[name] !== "required") return undefined;
  return name === "consent" ? labels.consentError : labels.requiredError;
}

function FieldError(props: {
  message: string | undefined;
}): ReactElement | null {
  return props.message ? (
    <p className="inquiry-form__error">{props.message}</p>
  ) : null;
}

/**
 * Renders inquiry field groups.
 *
 * @param props - Service category options, labels, and validation errors from Logic.
 */
export function InquiryFormFields(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryFormLabels;
  fieldErrors: Record<string, string>;
}): ReactElement {
  const { labels, fieldErrors } = props;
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
        <label htmlFor="inquiry-name">{labels.nameLabel}</label>
        <input id="inquiry-name" name="name" type="text" autoComplete="name" />
        <FieldError message={fieldError(fieldErrors, "name", labels)} />
      </div>
      <div className="inquiry-form__field-row">
        <div className="inquiry-form__field">
          <label htmlFor="inquiry-phone">{labels.phoneLabel}</label>
          <input
            id="inquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
          />
          <FieldError message={fieldError(fieldErrors, "phone", labels)} />
        </div>
        <div className="inquiry-form__field">
          <label htmlFor="inquiry-email">{labels.emailLabel}</label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            autoComplete="email"
          />
          <FieldError message={fieldError(fieldErrors, "email", labels)} />
        </div>
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-service">{labels.serviceLabel}</label>
        <select id="inquiry-service" name="serviceCategory" defaultValue="">
          <option value="" disabled>
            {labels.servicePlaceholder}
          </option>
          {props.serviceCategories.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-location">{labels.locationLabel}</label>
        <input id="inquiry-location" name="location" type="text" />
        <FieldError message={fieldError(fieldErrors, "location", labels)} />
      </div>
      <div className="inquiry-form__field">
        <label htmlFor="inquiry-message">{labels.messageLabel}</label>
        <textarea id="inquiry-message" name="message" rows={5} />
        <FieldError message={fieldError(fieldErrors, "message", labels)} />
      </div>
      <div className="inquiry-form__field inquiry-form__field--checkbox">
        <input id="inquiry-consent" name="consent" type="checkbox" />
        <label htmlFor="inquiry-consent">{labels.consentLabel}</label>
        <FieldError message={fieldError(fieldErrors, "consent", labels)} />
      </div>
    </>
  );
}
