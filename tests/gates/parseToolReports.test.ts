/**
 * @file Negative/positive fixtures for real tool-report parsers (no extension invention).
 */

import { describe, expect, it } from "vitest";
import {
  outputIndicatesNoMatchingFiles,
  parseDepcruiseJson,
  parseEslintJsonReport,
  parseJscpdJson,
  parseStylelintJsonReport,
  parseTscListFiles,
} from "../../scripts/lint-matrix/parse-tool-reports";
import { emptyToolReports } from "../../scripts/lint-matrix/collect-reports";

const ROOT = "/repo";

describe("parse tool reports", () => {
  it("parses eslint JSON filePath list", () => {
    const json = JSON.stringify([
      { filePath: "/repo/src/a.ts", messages: [] },
      { filePath: "/repo/src/b.tsx", messages: [{ message: "x" }] },
    ]);
    expect(parseEslintJsonReport(ROOT, json)).toEqual([
      "src/a.ts",
      "src/b.tsx",
    ]);
  });

  it("fails coverage invention: empty reports leave matrix holes", () => {
    expect(emptyToolReports()).toEqual([]);
  });

  it("parses stylelint JSON sources", () => {
    const json = JSON.stringify([{ source: "/repo/src/ui/CSS/a.css" }]);
    expect(parseStylelintJsonReport(ROOT, json)).toEqual(["src/ui/CSS/a.css"]);
  });

  it("parses tsc --listFiles and drops node_modules", () => {
    const text = [
      "/repo/src/a.ts",
      "/repo/node_modules/typescript/lib/lib.es5.d.ts",
      "/repo/tests/b.test.ts",
    ].join("\n");
    expect(parseTscListFiles(ROOT, text)).toEqual([
      "src/a.ts",
      "tests/b.test.ts",
    ]);
  });

  it("parses depcruise modules[].source", () => {
    const json = JSON.stringify({
      modules: [{ source: "src/a.ts" }, { source: "node_modules/x/index.js" }],
    });
    expect(parseDepcruiseJson(ROOT, json)).toEqual(["src/a.ts"]);
  });

  it("parses jscpd statistics sources", () => {
    const json = JSON.stringify({
      statistics: {
        formats: {
          typescript: {
            sources: {
              "/repo/src/a.ts": { lines: 10 },
              "/repo/scripts/b.ts": { lines: 5 },
            },
          },
        },
      },
      duplicates: [],
    });
    expect(parseJscpdJson(ROOT, json)).toEqual(["scripts/b.ts", "src/a.ts"]);
  });

  it("detects No matching files found as coverage refusal", () => {
    expect(outputIndicatesNoMatchingFiles("No matching files found")).toBe(
      true,
    );
    expect(outputIndicatesNoMatchingFiles("ok")).toBe(false);
  });
});
