/**
 * @file reads calc:handoff and the `?from=calculator` mark after mount (K4-1).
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

/** Hand-off visibility: `show` the board, `ask` the dialog, or `none` (K4-1). */
export type ContactsHandoffState = "show" | "ask" | "none";

/** The only mark The Hook sets; any other query is no mark (K4-1). */
const HANDOFF_MARK = "from=calculator";

function hasHandoffMark(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.size === 1 && params.toString() === HANDOFF_MARK;
}

/**
 * Decides what the contacts page does with a stored hand-off (K4-1).
 *
 * @param raw - Stored `calc:handoff` text or null.
 * @param search - `window.location.search`.
 * @param now - Current time in ms.
 * @returns `show` (valid payload and mark), `ask` (valid payload, no mark), else `none`.
 */
export function resolveContactsHandoffState(
  raw: string | null,
  search: string,
  now: number,
): ContactsHandoffState {
  if (readHandoffPayloadFromStorage(raw, now) === undefined) {
    return "none";
  }
  return hasHandoffMark(search) ? "show" : "ask";
}

/**
 * Loads a fresh hand-off payload on the client and tracks the visitor's answer.
 *
 * @returns Payload to show (null while asking or none), state, and answer handlers.
 */
export function useContactsHandoff(): {
  payload: HandoffPayload | null;
  state: ContactsHandoffState;
  handoffHydration: ContactsHandoffHydration | undefined;
  showSaved: () => void;
  skipSaved: () => void;
} {
  const [found, setFound] = useState<{
    payload: HandoffPayload | null;
    state: ContactsHandoffState;
  } | null>(null);
  const [answer, setAnswer] = useState<"show" | "skip" | undefined>(undefined);

  useEffect(() => {
    const raw = window.localStorage.getItem(CALC_HANDOFF_STORAGE_KEY);
    const now = Date.now();
    const state = resolveContactsHandoffState(raw, window.location.search, now);
    const payload = readHandoffPayloadFromStorage(raw, now) ?? null;
    // WHY: K4-1 reads storage and the mark only after mount so SSR stays the plain contacts page.
    /* eslint-disable react-hooks/set-state-in-effect -- post-mount storage read */
    setFound({ payload, state });
    /* eslint-enable react-hooks/set-state-in-effect -- re-enable after mount read */
  }, []);

  const state: ContactsHandoffState =
    found === null
      ? "none"
      : found.state === "ask"
        ? answer === "show"
          ? "show"
          : answer === "skip"
            ? "none"
            : "ask"
        : found.state;
  const payload = state === "show" && found !== null ? found.payload : null;
  const handoffHydration: ContactsHandoffHydration | undefined =
    found === null ? undefined : payload === null ? "none" : "loaded";

  return {
    payload,
    state,
    handoffHydration,
    showSaved: () => {
      setAnswer("show");
    },
    skipSaved: () => {
      setAnswer("skip");
    },
  };
}
