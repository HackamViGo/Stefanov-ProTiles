/**
 * @file TDD gate for about-us slug unification (folder + project.config).
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROJECT_CONFIG_CONTENT_PATHS } from "./contentLayoutContract";

const repoRoot = process.cwd();

describe("about-us slug consistency", () => {
  it("does not keep legacy content/about/ folder", () => {
    expect(existsSync(join(repoRoot, "content/about"))).toBe(false);
  });

  it("does not keep legacy content/about/about.json", () => {
    expect(existsSync(join(repoRoot, "content/about/about.json"))).toBe(false);
  });

  it("has canonical content/about-us/about-us.json", () => {
    expect(existsSync(join(repoRoot, "content/about-us/about-us.json"))).toBe(
      true,
    );
  });

  it("uses data.aboutUs in project.config.json", () => {
    const config = JSON.parse(
      readFileSync(join(repoRoot, "project.config.json"), "utf8"),
    ) as { data: Record<string, string> };
    expect(config.data["aboutUs"]).toBe(
      PROJECT_CONFIG_CONTENT_PATHS["aboutUs"],
    );
    expect(config.data["about"], "legacy data.about key").toBeUndefined();
  });

  it("has about-us key in page-hero.json", () => {
    const hero = JSON.parse(
      readFileSync(join(repoRoot, "content/site/page-hero.json"), "utf8"),
    ) as Record<string, unknown>;
    expect(hero["about-us"]).toBeDefined();
  });
});
