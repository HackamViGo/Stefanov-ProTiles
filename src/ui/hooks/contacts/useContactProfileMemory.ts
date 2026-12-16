/**
 * @file remembers the name and phone fields in the browser for 30 days (K6-3).
 */
"use client";

import { useEffect, type RefObject } from "react";
import {
  CONTACT_PROFILE_STORAGE_KEY,
  parseContactProfile,
  serializeContactProfile,
} from "@/contracts/contacts/contactProfile";

function fieldOf(form: HTMLFormElement, id: string): HTMLInputElement | null {
  const field = form.querySelector(`#${id}`);
  return field instanceof HTMLInputElement ? field : null;
}

function fillIfEmpty(field: HTMLInputElement | null, value: string): void {
  if (field !== null && field.value === "") {
    field.value = value;
  }
}

/**
 * Prefills `#contact-name` and `#contact-phone` after mount from storage and
 * saves them on every edit. Typed text is never overwritten; an expired or
 * malformed entry is removed; both fields empty removes the key.
 *
 * @param formRef - The contact form element.
 */
export function useContactProfileMemory(
  formRef: RefObject<HTMLFormElement | null>,
): void {
  useEffect(() => {
    const form = formRef.current;
    if (form === null) {
      return undefined;
    }
    const name = fieldOf(form, "contact-name");
    const phone = fieldOf(form, "contact-phone");
    const stored = parseContactProfile(
      window.localStorage.getItem(CONTACT_PROFILE_STORAGE_KEY),
      Date.now(),
    );
    if (stored.kind === "invalid") {
      window.localStorage.removeItem(CONTACT_PROFILE_STORAGE_KEY);
    } else if (stored.kind === "fresh") {
      fillIfEmpty(name, stored.name);
      fillIfEmpty(phone, stored.phone);
    }
    const save = (event: Event): void => {
      if (event.target !== name && event.target !== phone) {
        return;
      }
      const text = serializeContactProfile(
        name?.value ?? "",
        phone?.value ?? "",
        Date.now(),
      );
      if (text === null) {
        window.localStorage.removeItem(CONTACT_PROFILE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CONTACT_PROFILE_STORAGE_KEY, text);
      }
    };
    form.addEventListener("input", save);
    return () => {
      form.removeEventListener("input", save);
    };
  }, [formRef]);
}
