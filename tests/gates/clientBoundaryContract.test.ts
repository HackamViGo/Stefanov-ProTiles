/**
 * @file layout gate: page templates stay server components.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const TEMPLATES_ROOT = join("src/ui/components/templates");

function listTemplateFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const absolute = join(dir, entry);
    const stats = statSync(absolute);
    if (stats.isDirectory()) {
      files.push(...listTemplateFiles(absolute));
      continue;
    }
    if (entry.endsWith(".tsx")) {
      files.push(absolute);
    }
  }
  return files;
}

describe("client boundary contract", () => {
  it("keeps templates free of use client", () => {
    const offenders = listTemplateFiles(TEMPLATES_ROOT).filter((file) =>
      readFileSync(file, "utf8").includes('"use client"'),
    );
    expect(offenders).toEqual([]);
  });

  it("keeps home testimonials as a server component", () => {
    const source = readFileSync(
      join("src/ui/components/organisms/home/Testimonials.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/^\s*"use client"/m);
  });
});
