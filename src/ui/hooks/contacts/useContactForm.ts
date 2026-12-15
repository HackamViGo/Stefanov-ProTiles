/**
 * @file client contact form state, validation and inquiry mail (K2-3, K3-1, K3-2).
 */
"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import type { MailDraft } from "@/contracts/contacts/contactChannels";
import type { ContactFormLabels } from "@/contracts/contacts/contactFormLabels";
import {
  buildInquiryMailDraft,
  type InquiryValues,
} from "@/contracts/contacts/inquiryMailDraft";
import { validateContactFormRequired } from "@/contracts/contacts/validateContactForm";
import { useCoarsePointer } from "@/ui/hooks/shared/useCoarsePointer";
import { openInquiryMail } from "./openInquiryMail";

/** Mail wiring for the form: recipient, subject and service labels. */
export type ContactFormMail = {
  /** Inquiry mailbox from env, or null when unset. */
  email: string | null;
  /** Mail subject from contacts.json. */
  subjectBg: string;
  /** Service options, to turn the selected value into its label. */
  serviceCategories: { value: string; label: string }[];
};

function entry(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readInquiryValues(
  data: FormData,
  serviceCategories: ContactFormMail["serviceCategories"],
): InquiryValues {
  const service = entry(data, "serviceCategory");
  return {
    name: entry(data, "name"),
    phone: entry(data, "phone"),
    email: entry(data, "email"),
    serviceLabel:
      serviceCategories.find((option) => option.value === service)?.label ?? "",
    location: entry(data, "location"),
    message: entry(data, "message"),
  };
}

function evaluateSubmit(
  data: FormData,
  labels: ContactFormLabels,
  mail: ContactFormMail,
): {
  errors: Record<string, string>;
  unavailable: boolean;
  draft: MailDraft | null;
} {
  const errors = validateContactFormRequired({
    name: entry(data, "name"),
    phone: entry(data, "phone"),
    consent: data.get("consent") === "on",
  });
  if (Object.keys(errors).length > 0) {
    return { errors, unavailable: false, draft: null };
  }
  if (mail.email === null) {
    return { errors, unavailable: true, draft: null };
  }
  const values = readInquiryValues(data, mail.serviceCategories);
  const draft = buildInquiryMailDraft(values, labels, mail.subjectBg);
  return { errors, unavailable: false, draft };
}

/**
 * Holds contact form submit state. A valid submit asks permission, then opens
 * the visitor's mail program with the message filled in; the site sends and
 * stores nothing (K3-1).
 *
 * @param labels - Field and validation copy from Data.
 * @param mail - Recipient, subject and service labels.
 * @returns Errors, notices, dialog state and handlers.
 */
export function useContactForm(
  labels: ContactFormLabels,
  mail: ContactFormMail,
) {
  const coarse = useCoarsePointer();
  const [unavailableMessage, setUnavailableMessage] = useState<string | null>(
    null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pendingDraft, setPendingDraft] = useState<MailDraft | null>(null);

  const handleSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>): void => {
      event.preventDefault();
      setUnavailableMessage(null);
      const result = evaluateSubmit(
        new FormData(event.currentTarget),
        labels,
        mail,
      );
      setFieldErrors(result.errors);
      if (result.unavailable) {
        setUnavailableMessage(labels.submitUnavailableBg);
      }
      if (result.draft !== null) {
        setPendingDraft(result.draft);
      }
    },
    [labels, mail],
  );

  const confirmMail = useCallback((): void => {
    if (pendingDraft === null || mail.email === null) {
      throw new Error("confirmMail: no pending draft or no inquiry email");
    }
    openInquiryMail(mail.email, pendingDraft, coarse, {
      open: (url, target, features) => window.open(url, target, features),
      assign: (url) => {
        window.location.assign(url);
      },
    });
    setPendingDraft(null);
  }, [coarse, mail.email, pendingDraft]);

  const cancelMail = useCallback((): void => {
    setPendingDraft(null);
  }, []);

  return {
    unavailableMessage,
    fieldErrors,
    handleSubmit,
    mailDialogOpen: pendingDraft !== null,
    confirmMail,
    cancelMail,
  };
}
