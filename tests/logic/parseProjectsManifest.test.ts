/**
 * @file parseProjectsManifest validation behavior.
 */

import { describe, expect, it } from "vitest";
import { parseProjectsManifest } from "@/logic/projects/parseProjectsManifest";

const validChrome = {
  backLabel: "Back",
  closeLightboxLabel: "Close",
  prevImageLabel: "Prev",
  nextImageLabel: "Next",
};

const validEntry = {
  id: "mvp",
  slug: "mvp",
  title: "MVP",
  subtitle: "Demo",
  coverAlt: "Cover alt",
};

describe("parseProjectsManifest", () => {
  it("parses a minimal manifest with one project", () => {
    const result = parseProjectsManifest({
      chrome: validChrome,
      projects: [validEntry],
    });
    expect(result.projects).toHaveLength(1);
    expect(result.projects[0]?.slug).toBe("mvp");
    expect(result.projects[0]?.coverAlt).toBe("Cover alt");
  });

  it("rejects unknown root keys", () => {
    expect(() =>
      parseProjectsManifest({
        chrome: validChrome,
        projects: [validEntry],
        extra: true,
      }),
    ).toThrow(/extra/);
  });

  it("accepts an empty project list", () => {
    const result = parseProjectsManifest({ chrome: validChrome, projects: [] });
    expect(result.projects).toEqual([]);
  });

  it("rejects bad slug characters", () => {
    expect(() =>
      parseProjectsManifest({
        chrome: validChrome,
        projects: [{ ...validEntry, slug: "Bad_Slug" }],
      }),
    ).toThrow(/slug/);
  });
});
