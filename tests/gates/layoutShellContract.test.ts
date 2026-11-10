/**
 * @file gate: app/layout.tsx stays shell-only (ADR-0003).
 */

import { describe, expect, it } from "vitest";

import {
  assertLayoutShell,
  assertLayoutShellSource,
  extractImportSources,
} from "../../scripts/check-layout-shell";

describe("layout shell contract", () => {
  it("passes check-layout-shell on the live layout", () => {
    expect(() => {
      assertLayoutShell();
    }).not.toThrow();
  });

  it("extracts import sources from layout text", () => {
    const source = `import type { ReactNode } from "react";
import { SiteShellTemplate } from "@/ui/components/templates/site/SiteShellTemplate";`;
    expect(extractImportSources(source)).toContain(
      "@/ui/components/templates/site/SiteShellTemplate",
    );
  });

  it("rejects atom imports in layout source", () => {
    const source = `import { Button } from "@/ui/components/atoms/Button";
import { SiteShellTemplate } from "@/ui/components/templates/site/SiteShellTemplate";
import type { ReactNode } from "react";
import "@/ui/CSS/globals.css";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";
import { loadSiteMeta } from "@/logic/site/loadSiteMeta";
import { useThemeChoice } from "@/ui/hooks/site/useThemeChoice";`;
    expect(() => {
      assertLayoutShellSource("src/app/layout.tsx", source);
    }).toThrow(/must not import atoms/);
  });

  it("rejects page templates in layout source", () => {
    const source = `import { HomePageTemplate } from "@/ui/components/templates/home/HomePageTemplate";
import { SiteShellTemplate } from "@/ui/components/templates/site/SiteShellTemplate";
import type { ReactNode } from "react";
import "@/ui/CSS/globals.css";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";
import { loadSiteMeta } from "@/logic/site/loadSiteMeta";
import { useThemeChoice } from "@/ui/hooks/site/useThemeChoice";`;
    expect(() => {
      assertLayoutShellSource("src/app/layout.tsx", source);
    }).toThrow(/PageTemplate/);
  });
});
