/**
 * @file contacts page loader (K1-1, K2-1, K5-1).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";
import { parseContactsJson } from "@/logic/contacts/parseContactsJson";
import { readContentJson } from "@/logic/shared/readContentJson";

describe("loadContactsPage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // spec: K1-1
  it("builds a standalone page without calculator hand-off wiring", () => {
    const source = readFileSync(
      join(process.cwd(), "src/logic/contacts/loadContactsPage.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/@\/contracts\/calculator\//);
    expect(source).not.toContain("loadContactsHandoff");
    expect(source).not.toContain("calc:handoff");
    const page = loadContactsPage();
    expect(page.hero.title.length).toBeGreaterThan(0);
    expect(page.serviceCategories.length).toBeGreaterThan(0);
  });

  // spec: K2-1
  it("passes only the phone and the call label, with no details block copy", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_PHONE", "0894235435");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
    const page = loadContactsPage();
    expect(page.channels).toEqual({
      phone: "0894235435",
      email: null,
      callButtonLabel: "Обадете се",
    });
  });

  // spec: K3-1
  it("passes the inquiry email from env and the mail dialog copy", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", " office@example.com ");
    const page = loadContactsPage();
    expect(page.channels.email).toBe("office@example.com");
    expect(page.mailDialog.confirmLabelBg).toBe("Отворете пощата");
  });

  // spec: K2-1
  it("reports no phone when env is blank", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_PHONE", "  ");
    expect(loadContactsPage().channels.phone).toBeNull();
  });

  // spec: K5-1
  it("passes form copy from contacts.json only", () => {
    const fromJson = parseContactsJson(
      readContentJson("content/contacts/contacts.json"),
    );
    const page = loadContactsPage();
    expect(page.form).toEqual(fromJson.form);
    expect(page.channels.callButtonLabel).toBe(
      fromJson.details.callButtonLabel,
    );
  });
});
