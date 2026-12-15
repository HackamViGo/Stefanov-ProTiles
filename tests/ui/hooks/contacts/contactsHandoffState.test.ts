/**
 * @file hand-off visibility: mark, saved payload and the visitor's answer (K4-1).
 */

import { describe, expect, it } from "vitest";
import { bathroomHandoffPayloadFixture } from "../../../helpers/handoffPayloadFixture";
import { resolveContactsHandoffState } from "@/ui/hooks/contacts/useContactsHandoff";

const NOW = Date.now();
const fresh = { ...bathroomHandoffPayloadFixture, savedAt: NOW };
const stale = {
  ...bathroomHandoffPayloadFixture,
  savedAt: NOW - 31 * 24 * 60 * 60 * 1000,
};
const mark = "?from=calculator";

describe("resolveContactsHandoffState", () => {
  // spec: K4-1
  it("shows with a fresh payload and the mark", () => {
    expect(resolveContactsHandoffState(JSON.stringify(fresh), mark, NOW)).toBe(
      "show",
    );
  });

  // spec: K4-1
  it("asks with a fresh payload and no mark", () => {
    expect(resolveContactsHandoffState(JSON.stringify(fresh), "", NOW)).toBe(
      "ask",
    );
  });

  // spec: K4-1
  it("is none without a payload, with or without the mark", () => {
    expect(resolveContactsHandoffState(null, mark, NOW)).toBe("none");
    expect(resolveContactsHandoffState(null, "", NOW)).toBe("none");
  });

  // spec: K4-1
  it("is none for a stale or malformed payload", () => {
    expect(resolveContactsHandoffState(JSON.stringify(stale), mark, NOW)).toBe(
      "none",
    );
    expect(resolveContactsHandoffState("{oops", mark, NOW)).toBe("none");
  });

  // spec: K4-1
  it("treats another mark value or extra params as no mark", () => {
    const raw = JSON.stringify(fresh);
    expect(resolveContactsHandoffState(raw, "?from=x", NOW)).toBe("ask");
    expect(resolveContactsHandoffState(raw, "?from=calculator&a=1", NOW)).toBe(
      "ask",
    );
  });
});
