/**
 * @file hand-off message prefill helpers.
 */

import { describe, expect, it } from "vitest";

import {
  formatHandoffDetailsToggle,
  formatHandoffMessageText,
} from "@/contracts/handoff/handoffMessage";
import { bathroomHandoffPayloadFixture } from "../../helpers/handoffPayloadFixture";

const payload = {
  ...bathroomHandoffPayloadFixture,
  savedAt: 1_700_000_000_000,
  total: { label: "ignored", value: "от 1250 €" },
};

describe("handoffMessage", () => {
  // spec: K4-2
  it("formatHandoffMessageText joins lines and the contacts total label", () => {
    expect(formatHandoffMessageText(payload, "Ориентировъчна цена")).toBe(
      [
        "Баня до 15 м²: от 1250 €",
        "Къртене: след оглед",
        "Ориентировъчна цена: от 1250 €",
      ].join("\n"),
    );
  });

  // spec: K4-4
  it("formatHandoffDetailsToggle substitutes the line count", () => {
    expect(formatHandoffDetailsToggle("Вижте детайлите ({count})", 2)).toBe(
      "Вижте детайлите (2)",
    );
  });
});
