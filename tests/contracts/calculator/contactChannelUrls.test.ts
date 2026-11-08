/**
 * @file contact channel URL builders (Q9).
 */

import { describe, expect, it } from "vitest";
import {
  buildTelUrl,
  buildViberChatUrl,
  buildWhatsAppClickUrl,
  digitsForWaMe,
  toE164Phone,
} from "../../../src/contracts/calculator/contactChannelUrls";

describe("contactChannelUrls", () => {
  it("normalizes wa.me digits and encodes WhatsApp text", () => {
    expect(digitsForWaMe("+359 88 123 4567")).toBe("359881234567");
    const url = buildWhatsAppClickUrl("359881234567", "Здравей\nред 2");
    expect(url).toMatch(/^https:\/\/wa\.me\/359881234567\?text=/);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(
      "Здравей\nред 2",
    );
  });

  it("builds tel and viber links", () => {
    expect(toE164Phone("359881234567")).toBe("+359881234567");
    expect(buildTelUrl("+359881234567")).toBe("tel:+359881234567");
    expect(buildViberChatUrl("+359881234567")).toBe(
      "viber://chat?number=%2B359881234567",
    );
  });
});
