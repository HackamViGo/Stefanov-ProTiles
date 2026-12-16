/**
 * @file remembered contact name and phone: storage key, parse, freshness (K6-3).
 */

import { z } from "zod";
import { isWithinCalcStorageTtl } from "../handoff/handoffPayload";

/** localStorage key for the remembered name and phone (K6-3). */
export const CONTACT_PROFILE_STORAGE_KEY = "contact:profile";

const contactProfileSchema = z.object({
  name: z.string(),
  phone: z.string(),
  savedAt: z.number(),
});

/** Result of reading the stored profile text. */
export type ContactProfileReadResult =
  | { kind: "absent" }
  | { kind: "invalid" }
  | { kind: "fresh"; name: string; phone: string };

/**
 * Reads the stored profile text; expired and malformed entries are `invalid`.
 *
 * @param raw - Stored text or null.
 * @param nowMs - Current epoch milliseconds.
 * @returns `absent` for null, `invalid` when it must be removed, else the values.
 */
export function parseContactProfile(
  raw: string | null,
  nowMs: number,
): ContactProfileReadResult {
  if (raw === null) {
    return { kind: "absent" };
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    // WHY: malformed storage text is ignored and removed by the caller (K6-3).
    return { kind: "invalid" };
  }
  const parsed = contactProfileSchema.safeParse(json);
  if (!parsed.success || !isWithinCalcStorageTtl(parsed.data.savedAt, nowMs)) {
    return { kind: "invalid" };
  }
  return { kind: "fresh", name: parsed.data.name, phone: parsed.data.phone };
}

/**
 * Builds the text to store.
 *
 * @param name - Name field value.
 * @param phone - Phone field value.
 * @param nowMs - Current epoch milliseconds.
 * @returns JSON text, or null when both values are empty (the key is removed).
 */
export function serializeContactProfile(
  name: string,
  phone: string,
  nowMs: number,
): string | null {
  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  if (trimmedName === "" && trimmedPhone === "") {
    return null;
  }
  return JSON.stringify({
    name: trimmedName,
    phone: trimmedPhone,
    savedAt: nowMs,
  });
}
