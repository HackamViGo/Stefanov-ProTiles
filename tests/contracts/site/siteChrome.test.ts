/**
 * @file header call action builder tests.
 */

// design: service-pages — End of every page

import { describe, expect, it } from "vitest";

import { buildCallAction } from "@/contracts/site/siteChrome";

describe("buildCallAction", () => {
  it("returns null when no phone is configured", () => {
    expect(buildCallAction(null, "Обадете се")).toBeNull();
  });

  it("masks the number and keeps the label", () => {
    expect(buildCallAction("+359881234567", "Обадете се")).toEqual({
      phone: "+359881234567",
      maskedLabel: "+359 88X XXX XXX",
      label: "Обадете се",
    });
  });
});
