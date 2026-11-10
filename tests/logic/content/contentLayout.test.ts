/**
 * @file TDD gate for nine-folder content layout (ADR-0002).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCalculatorPage } from "../../../src/logic/calculator/loadCalculatorPage";
import { smokeSiteLoaders } from "../../../scripts/content-audit/smokeSiteLoaders";
import {
  CONTENT_ROOT_ALLOWLIST,
  CONTENT_TOP_DIRS,
  EXPECTED_JSON_PATHS,
  PROJECT_CONFIG_CONTENT_PATHS,
} from "./contentLayoutContract";

const repoRoot = process.cwd();

describe("content layout (ADR-0002)", () => {
  it("has only nine page/site folders at content root", () => {
    const entries = readdirSync(join(repoRoot, "content"), {
      withFileTypes: true,
    });
    const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
    for (const expected of CONTENT_TOP_DIRS) {
      expect(dirs, `missing content/${expected}/`).toContain(expected);
    }
    const unexpectedDirs = dirs.filter(
      (d) => !(CONTENT_TOP_DIRS as readonly string[]).includes(d),
    );
    expect(unexpectedDirs, "extra content/ directories").toEqual([]);
  });

  it("has no loose JSON files at content root", () => {
    const entries = readdirSync(join(repoRoot, "content"), {
      withFileTypes: true,
    });
    const rootJson = entries
      .filter((e) => e.isFile() && e.name.endsWith(".json"))
      .map((e) => e.name);
    expect(rootJson, "move JSON into site/ or page folders").toEqual([]);
  });

  it("allows only README and cross-page whitelist at content root", () => {
    const entries = readdirSync(join(repoRoot, "content"), {
      withFileTypes: true,
    });
    const rootFiles = entries.filter((e) => e.isFile()).map((e) => e.name);
    for (const file of rootFiles) {
      expect(
        CONTENT_ROOT_ALLOWLIST.has(file),
        `unexpected content/${file}`,
      ).toBe(true);
    }
  });

  it("has every expected JSON on disk", () => {
    const missing = EXPECTED_JSON_PATHS.filter(
      (p) => !existsSync(join(repoRoot, p)),
    );
    expect(missing, `missing JSON:\n${missing.join("\n")}`).toEqual([]);
  });

  it("matches project.config.json contentPaths", () => {
    const config = JSON.parse(
      readFileSync(join(repoRoot, "project.config.json"), "utf8"),
    ) as { data: Record<string, string> };
    const paths = { ...config.data };
    delete (paths as { root?: string }).root;
    expect(paths).toEqual(PROJECT_CONFIG_CONTENT_PATHS);
  });

  it("loads every page and chrome view model from content/", () => {
    expect(() => {
      smokeSiteLoaders();
      loadCalculatorPage();
    }).not.toThrow();
  });
});
