/**
 * @file href and media path guards for marketing JSON.
 */

import { describe, expect, it } from "vitest";
import {
  assertSafeSiteHref,
  assertSiteMediaPath,
} from "../../../src/logic/shared/assertSafeSiteHref";

describe("assertSafeSiteHref", () => {
  it("allows site-relative and contact scheme links", () => {
    expect(() => {
      assertSafeSiteHref("/contacts", "test.href");
    }).not.toThrow();
    expect(() => {
      assertSafeSiteHref("mailto:a@b.c", "test.href");
    }).not.toThrow();
    expect(() => {
      assertSafeSiteHref("tel:+359", "test.href");
    }).not.toThrow();
  });

  it("rejects protocol-relative and javascript URLs", () => {
    expect(() => {
      assertSafeSiteHref("//evil.example", "test.href");
    }).toThrow();
    expect(() => {
      assertSafeSiteHref("javascript:alert(1)", "test.href");
    }).toThrow(/must be a site-relative/);
  });
});

describe("assertSiteMediaPath", () => {
  it("requires /media/ paths without ..", () => {
    expect(() => {
      assertSiteMediaPath("/media/foo.avif", "test.photoSrc");
    }).not.toThrow();
    expect(() => {
      assertSiteMediaPath("/evil.avif", "test.photoSrc");
    }).toThrow();
    expect(() => {
      assertSiteMediaPath("/media/../x", "test.photoSrc");
    }).toThrow();
  });
});
