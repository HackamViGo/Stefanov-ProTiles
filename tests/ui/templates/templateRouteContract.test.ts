/**
 * @file UI gate: every app page slug has a matching template under ui/components/templates/<slug>/.
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const APP = join("src", "app");
const TEMPLATES_ROOT = join("src", "ui", "components", "templates");
const LEGACY_COMPONENTS = join("src", "components");

/** Top-level page slugs (excludes api). */
const PAGE_SLUGS = [
  "home",
  "about-us",
  "calculator",
  "contacts",
  "price-list",
  "privacy-policy",
  "projects",
  "services",
] as const;

function pascalSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

describe("template route contract", () => {
  it("removes legacy src/components/", () => {
    expect(existsSync(LEGACY_COMPONENTS)).toBe(false);
  });

  it("keeps templates/site/SiteShellTemplate.tsx for layout shell", () => {
    expect(
      existsSync(join(TEMPLATES_ROOT, "site", "SiteShellTemplate.tsx")),
    ).toBe(true);
  });

  it.each(PAGE_SLUGS)(
    "mirrors app/%s/page.tsx with ui/components/templates/%s/*PageTemplate.tsx",
    (slug) => {
      const pagePath = join(APP, slug, "page.tsx");
      expect(existsSync(pagePath)).toBe(true);

      const templateDir = join(TEMPLATES_ROOT, slug);
      expect(existsSync(templateDir)).toBe(true);

      const expectedName = `${pascalSlug(slug)}PageTemplate.tsx`;
      expect(existsSync(join(templateDir, expectedName))).toBe(true);
    },
  );

  it("has no flat template TSX files at templates/ root", () => {
    const entries = readdirSync(TEMPLATES_ROOT, { withFileTypes: true });
    const flatTemplates = entries.filter(
      (e) => e.isFile() && e.name.endsWith("PageTemplate.tsx"),
    );
    expect(flatTemplates).toHaveLength(0);
  });
});
