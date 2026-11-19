/**
 * @file visitor copy mapping for inquiry API outcomes.
 */

import { describe, expect, it } from "vitest";
import { mapInquiryFormErrorMessage } from "../../../src/contracts/contacts/mapInquiryFormErrorMessage";
import type { InquiryFormLabels } from "../../../src/contracts/contacts/inquiryFormLabels";

const labels: InquiryFormLabels = {
  nameLabel: "n",
  phoneLabel: "p",
  emailLabel: "e",
  serviceLabel: "s",
  locationLabel: "l",
  messageLabel: "m",
  consentLabel: "c",
  submitLabel: "go",
  submittingLabel: "…",
  servicePlaceholder: "—",
  successMessage: "ok",
  notConfiguredMessage: "not configured",
  deliveryFailedMessage: "delivery failed",
  deliveryTimeoutMessage: "delivery timeout",
  networkErrorMessage: "network",
  requiredError: "required",
  consentError: "consent",
};

describe("mapInquiryFormErrorMessage", () => {
  it("maps not_configured to configured copy", () => {
    const result = mapInquiryFormErrorMessage(
      { ok: false, status: 503, message: "not_configured" },
      labels,
    );
    expect(result.formError).toBe(labels.notConfiguredMessage);
  });

  it("maps delivery_failed and delivery_timeout", () => {
    expect(
      mapInquiryFormErrorMessage(
        { ok: false, status: 502, message: "delivery_failed" },
        labels,
      ).formError,
    ).toBe(labels.deliveryFailedMessage);
    expect(
      mapInquiryFormErrorMessage(
        { ok: false, status: 504, message: "delivery_timeout" },
        labels,
      ).formError,
    ).toBe(labels.deliveryTimeoutMessage);
  });

  it("keeps fieldErrors for validation_failed", () => {
    const result = mapInquiryFormErrorMessage(
      {
        ok: false,
        status: 400,
        message: "validation_failed",
        fieldErrors: { name: "required" },
      },
      labels,
    );
    expect(result.formError).toBeNull();
    expect(result.fieldErrors["name"]).toBe("required");
  });
});
