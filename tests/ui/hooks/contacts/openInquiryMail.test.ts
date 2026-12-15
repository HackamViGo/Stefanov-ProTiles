/**
 * @file inquiry mail opener: Gmail tab or mailto (K3-1).
 */

import { describe, expect, it, vi } from "vitest";
import { openInquiryMail } from "@/ui/hooks/contacts/openInquiryMail";

const draft = { subject: "S", body: "B" };

describe("openInquiryMail", () => {
  // spec: K3-1
  it("opens Gmail compose in a new tab on a fine pointer", () => {
    const opener = { open: vi.fn(), assign: vi.fn() };
    openInquiryMail("a@b.bg", draft, false, opener);
    expect(opener.assign).not.toHaveBeenCalled();
    expect(opener.open).toHaveBeenCalledWith(
      "https://mail.google.com/mail/?view=cm&fs=1&to=a%40b.bg&su=S&body=B",
      "_blank",
      "noopener",
    );
  });

  // spec: K3-1
  it("navigates to a mailto link on a coarse pointer", () => {
    const opener = { open: vi.fn(), assign: vi.fn() };
    openInquiryMail("a@b.bg", draft, true, opener);
    expect(opener.open).not.toHaveBeenCalled();
    expect(opener.assign).toHaveBeenCalledWith(
      "mailto:a@b.bg?subject=S&body=B",
    );
  });
});
