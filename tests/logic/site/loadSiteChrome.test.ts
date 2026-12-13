/**
 * @file loadSiteChrome call phone and theme copy (C13-2, C13-4).
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";

describe("loadSiteChrome", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // spec: C13-2
  it("builds the call pill data from the env phone", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_PHONE", "0894235435");
    expect(loadSiteChrome().header.call).toEqual({
      phone: "0894235435",
      maskedLabel: "+359 89X XXX XXX",
      label: "Обадете се",
    });
  });

  // spec: C13-2
  it("has no call control without a phone in env", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_PHONE", "  ");
    expect(loadSiteChrome().header.call).toBeNull();
  });

  // spec: C13-4
  it("gives the footer the same theme menu copy as the header", () => {
    const chrome = loadSiteChrome();
    expect(chrome.footer.theme).toEqual(chrome.header.theme);
    expect(chrome.footer.theme.options).toHaveLength(3);
  });
});
