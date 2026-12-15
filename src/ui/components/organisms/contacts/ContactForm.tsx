/**
 * @file client contact form and field groups (K2-2, K2-3, K3-1, K3-2).
 */
"use client";

import { useRef, type ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { DecisionDialog } from "../../molecules/DecisionDialog";
import { ContactButton } from "../../molecules/ContactButton";
import { formatMaskedPhone } from "@/contracts/contacts/contactChannels";
import type { ContactFormLabels } from "@/contracts/contacts/contactFormLabels";
import type { ContactsMailDialogCopy } from "@/contracts/contacts/contactsMailDialogCopy";
import { useContactForm } from "@/ui/hooks/contacts/useContactForm";
import { useContactProfileMemory } from "@/ui/hooks/contacts/useContactProfileMemory";
import { useContactFormHandoffPrefill } from "@/ui/hooks/contacts/useContactFormHandoffPrefill";
import type { ContactsHandoffPrefill } from "@/ui/hooks/contacts/useContactsHandoffView";

function fieldErrorMessage(
  fieldErrors: Record<string, string>,
  name: string,
  labels: ContactFormLabels,
): string | undefined {
  if (fieldErrors[name] !== "required") {
    return undefined;
  }
  return name === "consent" ? labels.consentError : labels.requiredError;
}

function FieldError(props: {
  message: string | undefined;
}): ReactElement | null {
  return props.message ? (
    <p className="contact-form__error">{props.message}</p>
  ) : null;
}

/**
 * Renders contact field groups.
 *
 * @param props - Service options, labels, and validation errors.
 */
export function ContactFormFields(props: {
  serviceCategories: { value: string; label: string }[];
  labels: ContactFormLabels;
  fieldErrors: Record<string, string>;
  message: string;
  service: string;
  serviceHintBg?: string;
  onMessageChange: (value: string) => void;
  onServiceChange: (value: string) => void;
}): ReactElement {
  const { labels, fieldErrors } = props;
  return (
    <>
      <div className="contact-form__field">
        <label htmlFor="contact-name">{labels.nameLabel}</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" />
        <FieldError message={fieldErrorMessage(fieldErrors, "name", labels)} />
      </div>
      <div className="contact-form__field-row">
        <div className="contact-form__field">
          <label htmlFor="contact-phone">{labels.phoneLabel}</label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
          />
          <FieldError
            message={fieldErrorMessage(fieldErrors, "phone", labels)}
          />
        </div>
        <div className="contact-form__field">
          <label htmlFor="contact-email">{labels.emailLabel}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
          />
        </div>
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-service">{labels.serviceLabel}</label>
        <select
          id="contact-service"
          name="serviceCategory"
          value={props.service}
          onChange={(event) => {
            props.onServiceChange(event.target.value);
          }}
        >
          <option value="" disabled>
            {labels.servicePlaceholder}
          </option>
          {props.serviceCategories.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {props.serviceHintBg !== undefined && props.service !== "" ? (
          <p className="contact-form__service-hint">{props.serviceHintBg}</p>
        ) : null}
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-location">{labels.locationLabel}</label>
        <input id="contact-location" name="location" type="text" />
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-message">{labels.messageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={props.message}
          onChange={(event) => {
            props.onMessageChange(event.target.value);
          }}
        />
      </div>
      <div className="contact-form__field contact-form__field--checkbox">
        <input id="contact-consent" name="consent" type="checkbox" />
        <label htmlFor="contact-consent">{labels.consentLabel}</label>
        <FieldError
          message={fieldErrorMessage(fieldErrors, "consent", labels)}
        />
      </div>
    </>
  );
}

/**
 * Renders the standalone contact form.
 *
 * @param props - Service categories and field labels from Logic.
 */
export function ContactForm(props: {
  serviceCategories: { value: string; label: string }[];
  labels: ContactFormLabels;
  serviceHintBg?: string;
  handoffPrefill?: ContactsHandoffPrefill;
  callChannel?: { phone: string; label: string } | null;
  quickEstimate?: { href: string; label: string };
  mail: { email: string | null; copy: ContactsMailDialogCopy };
}): ReactElement {
  const {
    unavailableMessage,
    fieldErrors,
    handleSubmit,
    mailDialogOpen,
    confirmMail,
    cancelMail,
  } = useContactForm(props.labels, {
    email: props.mail.email,
    subjectBg: props.mail.copy.subjectBg,
    serviceCategories: props.serviceCategories,
  });
  const formRef = useRef<HTMLFormElement>(null);
  useContactProfileMemory(formRef);
  const prefillBinding = useContactFormHandoffPrefill(props.handoffPrefill);
  const showServiceHint =
    props.serviceHintBg !== undefined && props.handoffPrefill !== undefined;

  return (
    <>
      <form
        ref={formRef}
        className="contact-form"
        name="contactForm"
        onSubmit={handleSubmit}
        noValidate
      >
        <ContactFormFields
          serviceCategories={props.serviceCategories}
          labels={props.labels}
          fieldErrors={fieldErrors}
          message={prefillBinding.message}
          service={prefillBinding.service}
          onMessageChange={prefillBinding.onMessageChange}
          onServiceChange={prefillBinding.onServiceChange}
          {...(showServiceHint ? { serviceHintBg: props.serviceHintBg } : {})}
        />
        {unavailableMessage ? (
          <p className="contact-form__notice" role="status">
            {unavailableMessage}
          </p>
        ) : null}
        <div className="contact-form__submit-row">
          <Button
            type="submit"
            className="contact-form__submit"
            variant="primary"
            isCta={true}
          >
            {props.labels.submitLabel}
          </Button>
          <div className="contact-form__alt-row">
            {props.callChannel !== null && props.callChannel !== undefined ? (
              <ContactButton
                kind="call"
                label={formatMaskedPhone(props.callChannel.phone)}
                accessibleLabel={`${props.callChannel.label}, ${formatMaskedPhone(props.callChannel.phone)}`}
                phone={props.callChannel.phone}
                className="contact-button--pill"
              />
            ) : null}
            {props.quickEstimate !== undefined ? (
              <Button
                href={props.quickEstimate.href}
                variant="secondary"
                className="contact-button--pill contact-form__quick-estimate"
              >
                {props.quickEstimate.label}
              </Button>
            ) : null}
          </div>
        </div>
      </form>
      <DecisionDialog
        open={mailDialogOpen}
        title={props.mail.copy.titleBg}
        body={props.mail.copy.bodyBg}
        confirmLabel={props.mail.copy.confirmLabelBg}
        cancelLabel={props.mail.copy.cancelLabelBg}
        onConfirm={confirmMail}
        onCancel={cancelMail}
        onDismiss={cancelMail}
        footer={
          <p className="calculator-prompt__note">
            <strong>{props.mail.copy.strongNoteBg}</strong>
          </p>
        }
      />
    </>
  );
}
