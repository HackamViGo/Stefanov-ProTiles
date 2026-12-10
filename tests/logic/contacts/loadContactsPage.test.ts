/**
 * @file contacts page loader (K1-1, K2-1, K5-1).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";
import { parseContactsJson } from "@/logic/contacts/parseContactsJson";
import { readContentJson } from "@/logic/shared/readContentJson";
import { loadSiteMeta } from "@/logic/site/loadSiteMeta";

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
  it("attaches service area copy and hides missing channel values", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_PHONE", "0894235435");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
    const page = loadContactsPage();
    expect(page.channels.serviceAreaLine).toBe(loadSiteMeta().description);
    expect(page.channels.serviceAreaLine).toContain("20 км");
    expect(page.channels.phone).toBe("0894235435");
    expect(page.channels.email).toBeNull();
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
