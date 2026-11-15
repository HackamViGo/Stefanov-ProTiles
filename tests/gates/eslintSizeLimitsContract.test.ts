/**
 * @file locks every ESLint size/complexity tuple to eslint-size-limits.md.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Cap = readonly [glob: string, max: number];

type FnCapBlock = {
  readonly files: readonly string[];
  readonly max: number;
};

type SizeLimitsSnapshot = {
  readonly sizeCalls: readonly Cap[];
  readonly catchAllMaxLines: number;
  readonly catchAllFnTs: number;
  readonly catchAllFnTsx: number;
  readonly complexitySrc: number;
  readonly complexityUi: number;
  readonly maxDepth: number;
  readonly maxParams: number;
  readonly maxNestedCallbacks: number;
  readonly testsMaxNestedCallbacks: number;
  readonly fnCaps: readonly FnCapBlock[];
};

/** Canonical tuples from docs/standards/eslint-size-limits.md (and eslint.config.mjs). */
const EXPECTED: SizeLimitsSnapshot = {
  sizeCalls: [
    ["src/ui/components/atoms/**/*.{ts,tsx}", 60],
    ["src/ui/components/molecules/**/*.{ts,tsx}", 100],
    ["src/ui/components/organisms/**/*.{ts,tsx}", 160],
    ["src/ui/components/templates/**/*.{ts,tsx}", 80],
    ["src/ui/hooks/calculator/**/*.{ts,tsx}", 200],
    ["src/ui/hooks/projects/**/*.{ts,tsx}", 200],
    ["src/ui/components/molecules/calculator/**/*.{ts,tsx}", 200],
    ["src/ui/components/organisms/calculator/**/*.{ts,tsx}", 130],
    ["src/logic/calculator/**/*.ts", 200],
    ["src/contracts/calculator/**/*.ts", 255],
  ],
  catchAllMaxLines: 300,
  catchAllFnTs: 60,
  catchAllFnTsx: 150,
  complexitySrc: 12,
  complexityUi: 10,
  maxDepth: 3,
  maxParams: 4,
  maxNestedCallbacks: 3,
  testsMaxNestedCallbacks: 4,
  fnCaps: [
    { files: ["src/ui/hooks/projects/**/*.ts"], max: 85 },
    { files: ["src/ui/hooks/calculator/**/*.ts"], max: 75 },
    { files: ["src/logic/calculator/**/*.ts"], max: 70 },
    { files: ["src/contracts/calculator/**/*.ts"], max: 80 },
    {
      files: [
        "src/ui/components/molecules/calculator/**/*.tsx",
        "src/ui/components/organisms/calculator/**/*.tsx",
      ],
      max: 130,
    },
  ],
};

/** Doc table globs (shorter than eslint file globs) + file / optional fn caps. */
const EXPECTED_DOC_ROWS: readonly {
  glob: string;
  file: number;
  fn?: number;
}[] = [
  { glob: "src/ui/components/atoms/**", file: 60 },
  { glob: "src/ui/components/molecules/**", file: 100 },
  { glob: "src/ui/components/organisms/**", file: 160 },
  { glob: "src/ui/components/templates/**", file: 80 },
  { glob: "src/ui/hooks/projects/**", file: 200, fn: 85 },
  { glob: "src/ui/hooks/calculator/**", file: 200, fn: 75 },
  { glob: "src/ui/components/molecules/calculator/**", file: 200, fn: 130 },
  { glob: "src/ui/components/organisms/calculator/**", file: 130, fn: 130 },
  { glob: "src/logic/calculator/**", file: 200, fn: 70 },
  { glob: "src/contracts/calculator/**", file: 255, fn: 80 },
];

function requireMatch(source: string, re: RegExp, label: string): string {
  const match = re.exec(source);
  if (match?.[1] === undefined) {
    throw new Error(`missing ${label}`);
  }
  return match[1];
}

function extractSizeCalls(source: string): Cap[] {
  return [...source.matchAll(/size\(\[\s*"([^"]+)"\s*\],\s*(\d+)\)/g)].map(
    (m) => [m[1] ?? "", Number(m[2])] as Cap,
  );
}

function extractFnCapBlocks(source: string): FnCapBlock[] {
  const blocks: FnCapBlock[] = [];
  const re =
    /files:\s*\[([^\]]+)\]\s*,\s*rules:\s*\{\s*"max-lines-per-function":\s*\[\s*(?:SEV|"error")\s*,\s*\{\s*max:\s*(\d+)/g;
  for (const match of source.matchAll(re)) {
    const files = [...(match[1] ?? "").matchAll(/"([^"]+)"/g)].map(
      (m) => m[1] ?? "",
    );
    // Catch-all `.tsx` function cap is recorded separately as catchAllFnTsx.
    if (files.length === 1 && files[0] === "src/**/*.tsx") {
      continue;
    }
    blocks.push({ files, max: Number(match[2]) });
  }
  return blocks;
}

function extractSizeLimits(source: string): SizeLimitsSnapshot {
  const catchAllMaxLines = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?"max-lines":\s*\[\s*"error"\s*,\s*\{\s*max:\s*(\d+)/,
      "catch-all max-lines",
    ),
  );
  const catchAllFnTs = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?"max-lines-per-function":\s*\[\s*"error"\s*,\s*\{\s*max:\s*(\d+)/,
      "catch-all max-lines-per-function (.ts)",
    ),
  );
  const catchAllFnTsx = Number(
    requireMatch(
      source,
      /files:\s*\["src\/\*\*\/\*\.tsx"\][\s\S]*?"max-lines-per-function":\s*\[\s*"error"\s*,\s*\{\s*max:\s*(\d+)/,
      "catch-all max-lines-per-function (.tsx)",
    ),
  );
  const complexitySrc = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?complexity:\s*\[\s*"error"\s*,\s*(\d+)/,
      "src complexity",
    ),
  );
  const complexityUi = Number(
    requireMatch(
      source,
      /files:\s*\["src\/ui\/components\/\*\*\/\*\.\{ts,tsx\}"\][\s\S]*?complexity:\s*\[\s*SEV\s*,\s*(\d+)/,
      "ui/components complexity",
    ),
  );
  const maxDepth = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?"max-depth":\s*\[\s*"error"\s*,\s*(\d+)/,
      "max-depth",
    ),
  );
  const maxParams = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?"max-params":\s*\[\s*"error"\s*,\s*(\d+)/,
      "max-params",
    ),
  );
  const maxNestedCallbacks = Number(
    requireMatch(
      source,
      /files:\s*SRC[\s\S]*?"max-nested-callbacks":\s*\[\s*"error"\s*,\s*(\d+)/,
      "max-nested-callbacks",
    ),
  );
  const testsMaxNestedCallbacks = Number(
    requireMatch(
      source,
      /files:\s*\["tests\/\*\*\/\*\.\{ts,tsx\}"\][\s\S]*?"max-nested-callbacks":\s*\[\s*"error"\s*,\s*(\d+)/,
      "tests max-nested-callbacks",
    ),
  );

  return {
    sizeCalls: extractSizeCalls(source),
    catchAllMaxLines,
    catchAllFnTs,
    catchAllFnTsx,
    complexitySrc,
    complexityUi,
    maxDepth,
    maxParams,
    maxNestedCallbacks,
    testsMaxNestedCallbacks,
    fnCaps: extractFnCapBlocks(source),
  };
}

function assertMarkdownLocksExpected(md: string): void {
  expect(md).toContain(
    "300 file; 60 per function (`.ts`); 150 per function (`.tsx`)",
  );
  expect(md).toMatch(/`complexity`\s*\|\s*12\s*\(`src\/\*\*`\)/);
  expect(md).toContain("**10** under `src/ui/components/**`");
  expect(md).toMatch(/`max-depth`\s*\|\s*3\b/);
  expect(md).toMatch(/`max-params`\s*\|\s*4\b/);
  expect(md).toMatch(
    /`max-nested-callbacks`\s*\|\s*3\s*\(tests:\s*4 under `tests\/\*\*`\)/,
  );

  for (const row of EXPECTED_DOC_ROWS) {
    const escaped = row.glob.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const fnPart =
      row.fn === undefined ? "" : String.raw`\s*\|\s*.*?${String(row.fn)}`;
    const re = new RegExp(
      String.raw`\|\s*\`${escaped}\`[^|\n]*\|\s*${String(row.file)}${fnPart}`,
    );
    expect(md, `doc row ${row.glob}`).toMatch(re);
  }

  for (const [eslintGlob, max] of EXPECTED.sizeCalls) {
    const docGlob = eslintGlob
      .replace(/\*\*\/\*\.\{ts,tsx\}$/, "**")
      .replace(/\*\*\/\*\.ts$/, "**")
      .replace(/\*\*\/\*\.tsx$/, "**");
    const maxLabel = String(max);
    expect(md, `doc glob for ${eslintGlob}`).toContain(`\`${docGlob}\``);
    expect(md, `doc file cap ${maxLabel} for ${eslintGlob}`).toMatch(
      new RegExp(
        String.raw`\`${docGlob.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\`[^|\n]*\|\s*${maxLabel}\b`,
      ),
    );
  }
}

describe("eslint size limits contract", () => {
  const eslintPath = "eslint.config.mjs";
  const standardPath = join("docs", "standards", "eslint-size-limits.md");
  const eslintSource = readFileSync(eslintPath, "utf8");
  const standardSource = readFileSync(standardPath, "utf8");

  it("extracts size/complexity tuples equal to EXPECTED", () => {
    expect(extractSizeLimits(eslintSource)).toEqual(EXPECTED);
  });

  it("documents the same globs and numbers in eslint-size-limits.md", () => {
    assertMarkdownLocksExpected(standardSource);
  });

  it("places calculator function caps after architectureRules and before Prettier", () => {
    const archIdx = eslintSource.indexOf("...architectureRules");
    const calcFnIdx = eslintSource.indexOf("per-folder function caps");
    // Import is earlier; the trailing config entry must stay last.
    const prettierIdx = eslintSource.lastIndexOf("eslintConfigPrettier");
    expect(archIdx).toBeGreaterThan(-1);
    expect(calcFnIdx).toBeGreaterThan(-1);
    expect(prettierIdx).toBeGreaterThan(-1);
    expect(archIdx).toBeLessThan(calcFnIdx);
    expect(calcFnIdx).toBeLessThan(prettierIdx);
  });

  it("fails extraction equality when a size tuple is mutated in a copy", () => {
    const needle = 'size(["src/ui/hooks/calculator/**/*.{ts,tsx}"], 200)';
    const mutated = eslintSource.replace(needle, needle.replace("200", "199"));
    expect(mutated).not.toBe(eslintSource);
    expect(extractSizeLimits(mutated)).not.toEqual(EXPECTED);
    expect(extractSizeCalls(mutated)).not.toEqual([...EXPECTED.sizeCalls]);
  });
});
