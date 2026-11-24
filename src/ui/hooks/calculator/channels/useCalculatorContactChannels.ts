/**
 * @file phone action for the calculator final Offer.
 */
"use client";

import { useCallback } from "react";
import {
  buildTelUrl,
  toE164Phone,
} from "@/contracts/calculator/contactChannelUrls";

/**
 * Provides the optional Call action for the calculator final Offer.
 *
 * @param phone - Public phone configured for the site.
 * @returns Whether Call is usable and the action that opens the dialer.
 */
export function useCalculatorContactChannels(phone: string | null): {
  canUse: boolean;
  open: () => void;
} {
  const e164 = phone === null ? null : toE164Phone(phone);
  const open = useCallback(() => {
    if (e164 === null) {
      return;
    }
    window.location.href = buildTelUrl(e164);
  }, [e164]);
  return { canUse: e164 !== null, open };
}
