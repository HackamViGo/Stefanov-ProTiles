/**
 * @file reads calc:handoff after mount for contacts prefill (K4-1).
 */
"use client";

import { useEffect, useState } from "react";
import {
  CALC_HANDOFF_STORAGE_KEY,
  type HandoffPayload,
  readHandoffPayloadFromStorage,
} from "@/contracts/handoff/handoffPayload";

/** Hydration marker for contacts hand-off read (K4-1). */
export type ContactsHandoffHydration = "none" | "loaded";

/**
 * Loads a fresh hand-off payload from localStorage on the client.
 *
 * @returns Active payload after mount and a post-read hydration marker.
 */
export function useContactsHandoff(): {
  payload: HandoffPayload | null;
  handoffHydration: ContactsHandoffHydration | undefined;
} {
  const [payload, setPayload] = useState<HandoffPayload | null>(null);
  const [handoffHydration, setHandoffHydration] = useState<
    ContactsHandoffHydration | undefined
  >(undefined);

  useEffect(() => {
    const raw = window.localStorage.getItem(CALC_HANDOFF_STORAGE_KEY);
    const found = readHandoffPayloadFromStorage(raw, Date.now()) ?? null;
    // WHY: K4-1 reads storage only after mount so SSR stays the plain contacts page.
    /* eslint-disable react-hooks/set-state-in-effect -- post-mount storage read and hydration marker */
    setPayload(found);
    setHandoffHydration(found === null ? "none" : "loaded");
    /* eslint-enable react-hooks/set-state-in-effect -- re-enable after mount read */
  }, []);

  return { payload, handoffHydration };
}
