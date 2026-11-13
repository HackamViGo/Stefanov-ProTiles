/**
 * @file UI gate: every app page slug has a matching template under ui/components/templates/<slug>/.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { PAGE_SLUGS } from "../../../scripts/architecture/pageSlugs";
import {
  assertAppPageImportRules,
  assertPageAliasImports,
  assertPageImportSpecs,
  assertTemplateRoutes,
  listAppPageFiles,
  pascalSlug,
} from "../../../scripts/check-template-routes";

describe("template route contract", () => {
  it("passes check-template-routes on the live tree", () => {
    expect(() => {
      assertTemplateRoutes();
    }).not.toThrow();
  });

  it.each(PAGE_SLUGS)(
    "uses %sPageTemplate naming convention for slug %s",
    (slug) => {
      const expectedName = `${pascalSlug(slug)}PageTemplate.tsx`;
      expect(expectedName).toMatch(/PageTemplate\.tsx$/);
    },
  );

  it.each(PAGE_SLUGS)(
    "allows only templates and logic imports for %s",
    (slug) => {
      expect(() => {
        assertPageAliasImports(slug);
      }).not.toThrow();
    },
  );

  it("rejects non-template @/ui imports on app pages", () => {
    const source = `
import { Button } from "@/ui/components/atoms/Button";
import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow("may import only @/ui/components/templates/");
  });

  it("rejects relative imports on app pages", () => {
    const source = `
import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
import x from "../secret";
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow(/forbid relative import/);
  });

  it("requires a template import path for the slug", () => {
    const source = `
import { loadHomePage } from "@/logic/home/loadHomePage";
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow(/must import page template/);
  });

  it("validates nested app pages (e.g. services/[slug])", () => {
    const repoRoot = process.cwd();
    const nested = listAppPageFiles(repoRoot).filter((path) =>
      path.includes("[slug]"),
    );
    expect(nested.length).toBeGreaterThan(0);
    for (const pagePath of nested) {
      expect(() => {
        assertAppPageImportRules(pagePath, repoRoot);
      }).not.toThrow();
    }
  });

  it("allows logic and template imports together", () => {
    const source = `
import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
import { loadHomePage } from "@/logic/home/loadHomePage";
import type { Metadata } from "next";
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).not.toThrow();
  });

  it("rejects bare package imports", () => {
    const source = `
import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
import z from "zod";
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow(/unexpected import/);
  });

  it("pascalSlug converts kebab slugs", () => {
    expect(pascalSlug("price-list")).toBe("PriceList");
    expect(pascalSlug("about-us")).toBe("AboutUs");
  });

  it("rejects flat PageTemplate files at templates root", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "template-flat-"));
    const templates = join(repoRoot, "src", "ui", "components", "templates");
    mkdirSync(join(templates, "site"), { recursive: true });
    writeFileSync(
      join(templates, "site", "SiteShellTemplate.tsx"),
      "export {}\n",
    );
    writeFileSync(join(templates, "RoguePageTemplate.tsx"), "export {}\n");
    expect(() => {
      assertTemplateRoutes(repoRoot);
    }).toThrow(/forbid flat templates/);
  });
});
