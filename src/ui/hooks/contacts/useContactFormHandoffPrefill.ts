/**
 * @file applies hand-off prefill without erasing visitor edits (K4-2).
 */
"use client";

import { useEffect, useRef, useState } from "react";
import type { ContactsHandoffPrefill } from "./useContactsHandoffView";

/**
 * Whether an incoming hand-off value may replace the current field value.
 *
 * @param touched - Visitor edited the field after mount.
 * @param current - Controlled field value.
 * @param incoming - Hand-off value when storage becomes available.
 * @returns True when the field may be overwritten by hand-off copy.
 */
export function shouldApplyHandoffPrefillValue(
  touched: boolean,
  current: string,
  incoming: string | undefined,
): boolean {
  if (incoming === undefined) {
    return false;
  }
  if (touched) {
    return false;
  }
  return current.trim() === "";
}

/**
 * Prefills service and message only while the fields are empty and untouched.
 *
 * @param prefill - Hand-off message and service when storage is fresh.
 * @returns Controlled message and service values with touch-aware updates.
 */
export function useContactFormHandoffPrefill(
  prefill: ContactsHandoffPrefill | undefined,
): {
  message: string;
  service: string;
  onMessageChange: (value: string) => void;
  onServiceChange: (value: string) => void;
} {
  const [message, setMessage] = useState("");
  const [service, setService] = useState("");
  const messageTouched = useRef(false);
  const serviceTouched = useRef(false);

  useEffect(() => {
    if (
      shouldApplyHandoffPrefillValue(
        messageTouched.current,
        message,
        prefill?.message,
      )
    ) {
      setMessage(prefill?.message ?? "");
    }
    if (
      shouldApplyHandoffPrefillValue(
        serviceTouched.current,
        service,
        prefill?.service,
      )
    ) {
      setService(prefill?.service ?? "");
    }
  }, [message, prefill, service]);

  return {
    message,
    service,
    onMessageChange: (value: string) => {
      messageTouched.current = true;
      setMessage(value);
    },
    onServiceChange: (value: string) => {
      serviceTouched.current = true;
      setService(value);
    },
  };
}
