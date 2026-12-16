/**
 * @file hand-off derived view state for the contacts template (K4-2, K4-4).
 */
"use client";

import { useMemo } from "react";
import type { ContactsHandoffCopy } from "@/contracts/contacts/contactsHandoffCopy";
import { formatHandoffMessageText } from "@/contracts/handoff/handoffMessage";
import type { HandoffPayload } from "@/contracts/handoff/handoffPayload";
import { useContactsHandoff } from "./useContactsHandoff";
import { useContactsHandoffMobileLayout } from "./useContactsHandoffMobileLayout";

/** Prefill applied to the contacts form when hand-off storage is fresh. */
export type ContactsHandoffPrefill = {
  /** Multiline message built from stored summary lines. */
  message: string;
  /** Service select value from the stored payload. */
  service: HandoffPayload["service"];
};

/**
 * Client hand-off read path plus prefill and mobile board chrome.
 *
 * @param handoffCopy - Parsed contacts hand-off copy block.
 * @returns Prefill values and embedded SummaryBoard props when storage is valid.
 */
export function useContactsHandoffView(handoffCopy: ContactsHandoffCopy) {
  const { payload, state, handoffHydration, showSaved, skipSaved } =
    useContactsHandoff();
  const mobileHandoff = useContactsHandoffMobileLayout();

  return useMemo(() => {
    if (payload === null) {
      return {
        payload: null as HandoffPayload | null,
        state,
        showSaved,
        skipSaved,
        handoffHydration,
        hero: undefined,
        prefill: undefined,
        embeddedBoard: undefined,
      };
    }
    const mobileCollapse = mobileHandoff
      ? { toggleLabel: handoffCopy.mobileDetailsToggleBg }
      : undefined;
    return {
      payload,
      state,
      showSaved,
      skipSaved,
      handoffHydration,
      hero: handoffCopy.hero,
      prefill: {
        message: formatHandoffMessageText(payload, handoffCopy.totalLabelBg),
        service: payload.service,
      },
      embeddedBoard: {
        payload,
        totalLabelBg: handoffCopy.totalLabelBg,
        ...(mobileCollapse !== undefined ? { mobileCollapse } : {}),
      },
    };
  }, [
    handoffCopy,
    handoffHydration,
    mobileHandoff,
    payload,
    showSaved,
    skipSaved,
    state,
  ]);
}
