/**
 * @file scans theme tokens and site CSS for architecture violations.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import type { DesignTokenFinding } from "./designTokenTypes";

const NEAR_DUPE_RGB_DISTANCE = 12;

type Rgb = readonly [number, number, number];

type TokenDef = {
  name: string;
  raw: string;
  file: string;
  line: number;
  scope: string;
};

/**
 * Scans the theme token graph and site CSS for architecture violations.
 *
 * @param rootDir - Repository root (defaults to process.cwd()).
 * @returns Findings (empty when clean).
 */
export function scanDesignTokens(
  rootDir: string = process.cwd(),
): DesignTokenFinding[] {
  const themeDir = path.join(rootDir, "src/ui/CSS");
  const tokensDir = path.join(themeDir, "tokens");

  const tokenFiles = ["primitives.css", "themes.css"].map((name) =>
    path.join(tokensDir, name),
  );
  const presentationCssFiles = listPresentationCssFiles(themeDir);

  const defs: TokenDef[] = [];
  for (const file of tokenFiles) {
    defs.push(...parseTokenDefs(file, rootDir));
  }
  for (const file of presentationCssFiles) {
    defs.push(...parseTokenDefs(file, rootDir));
  }

  const usageFiles = [
    ...tokenFiles,
    ...presentationCssFiles,
    path.join(rootDir, "src/app/layout.tsx"),
  ];
  const usages = collectUsages(usageFiles, rootDir);

  const themesFile = path.join(tokensDir, "themes.css");

  const findings: DesignTokenFinding[] = [];
  findings.push(...findUnusedTokens(defs, usages));
  findings.push(...findNearDupesAndDuplicateLiterals(defs));
  findings.push(...findSiteTierLeaks(presentationCssFiles, rootDir));
  findings.push(...findSiteRgbLiterals(presentationCssFiles, rootDir));
  findings.push(...findSiteThemeSelectors(presentationCssFiles, rootDir));
  findings.push(...findThemeCharcoalRgb(themesFile, rootDir));
  findings.push(...findThemeBlackRgb(themesFile, rootDir));
  findings.push(...findSemanticRawHex(defs));
  findings.push(...findPrimitiveHostsSemantic(defs));
  findings.push(...findFooterAlwaysDark(defs));

  return findings.sort(
    (a, b) =>
      a.ruleId.localeCompare(b.ruleId) ||
      a.file.localeCompare(b.file) ||
      a.line - b.line,
  );
}

function rel(rootDir: string, absolute: string): string {
  return path.relative(rootDir, absolute).split(path.sep).join("/");
}

function listPresentationCssFiles(themeDir: string): string[] {
  const presentationDirs = ["site", "projects"].map((name) =>
    path.join(themeDir, name),
  );
  const files: string[] = [];
  for (const dir of presentationDirs) {
    if (!existsSync(dir)) {
      continue;
    }
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".css")) {
        files.push(path.join(dir, name));
      }
    }
  }
  return files.sort();
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function parseTokenDefs(absolutePath: string, rootDir: string): TokenDef[] {
  const text = stripComments(readFileSync(absolutePath, "utf8"));
  const file = rel(rootDir, absolutePath);
  const defs: TokenDef[] = [];
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let blockMatch: RegExpExecArray | null;
  while ((blockMatch = blockRe.exec(text)) !== null) {
    const scope = blockMatch[1]?.trim().replace(/\s+/g, " ") ?? "";
    const body = blockMatch[2] ?? "";
    const bodyStart = blockMatch.index + (blockMatch[1]?.length ?? 0) + 1;
    const declRe = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
    let declMatch: RegExpExecArray | null;
    while ((declMatch = declRe.exec(body)) !== null) {
      const name = declMatch[1];
      const raw = declMatch[2]?.trim();
      if (!name || raw === undefined) continue;
      const line = lineAt(text, bodyStart + declMatch.index);
      defs.push({ name, raw, file, line, scope });
    }
  }
  return defs;
}

function lineAt(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

function collectUsages(
  absolutePaths: string[],
  rootDir: string,
): Map<string, { file: string; line: number }[]> {
  const usages = new Map<string, { file: string; line: number }[]>();
  const varRe = /var\(\s*(--[a-zA-Z0-9-]+)/g;
  const fontVarRe = /variable:\s*["'](--[a-zA-Z0-9-]+)["']/g;

  for (const absolutePath of absolutePaths) {
    const text = readFileSync(absolutePath, "utf8");
    const file = rel(rootDir, absolutePath);
    recordTokenUsages(text, file, varRe, usages);
    recordTokenUsages(text, file, fontVarRe, usages);
  }
  return usages;
}

function recordTokenUsages(
  text: string,
  file: string,
  pattern: RegExp,
  usages: Map<string, { file: string; line: number }[]>,
): void {
  pattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const name = match[1];
    if (name === undefined || name.length === 0) {
      continue;
    }
    const list = usages.get(name) ?? [];
    list.push({ file, line: lineAt(text, match.index) });
    usages.set(name, list);
  }
}

function findUnusedTokens(
  defs: TokenDef[],
  usages: Map<string, { file: string; line: number }[]>,
): DesignTokenFinding[] {
  const byName = new Map<string, TokenDef>();
  for (const def of defs) {
    const existing = byName.get(def.name);
    if (!existing || def.file.includes("ui/CSS/tokens/")) {
      byName.set(def.name, def);
    }
  }

  const findings: DesignTokenFinding[] = [];
  for (const [name, def] of byName) {
    const usedAsAlias = defs.some(
      (d) => d.name !== name && d.raw.includes(name),
    );
    const refs = usages.get(name) ?? [];
    const defKeys = new Set(
      defs
        .filter((d) => d.name === name)
        .map((d) => `${d.file}:${String(d.line)}`),
    );
    const realUses = refs.filter(
      (r) => !defKeys.has(`${r.file}:${String(r.line)}`),
    );

    if (!usedAsAlias && realUses.length === 0) {
      findings.push({
        ruleId: "unused-token",
        file: def.file,
        line: def.line,
        message: `${name} is defined but never referenced via var()`,
      });
    }
  }
  return findings;
}

function parseHex(raw: string): Rgb | null {
  const m = raw.trim().match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!m?.[1]) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

function rgbDistance(a: Rgb, b: Rgb): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function findNearDupesAndDuplicateLiterals(
  defs: TokenDef[],
): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];

  const byScope = new Map<string, TokenDef[]>();
  for (const def of defs) {
    const key = `${def.file}::${def.scope}`;
    const list = byScope.get(key) ?? [];
    list.push(def);
    byScope.set(key, list);
  }

  for (const [, scopeDefs] of byScope) {
    const hexDefs: { def: TokenDef; rgb: Rgb; hex: string }[] = [];
    for (const def of scopeDefs) {
      const rgb = parseHex(def.raw);
      if (!rgb) continue;
      const hex = `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
      hexDefs.push({ def, rgb, hex });
    }

    const byHex = new Map<string, TokenDef[]>();
    for (const item of hexDefs) {
      const list = byHex.get(item.hex) ?? [];
      list.push(item.def);
      byHex.set(item.hex, list);
    }
    for (const [hex, list] of byHex) {
      if (list.length < 2) continue;
      const names = list.map((d) => d.name).join(", ");
      const first = list[0];
      if (!first) continue;
      findings.push({
        ruleId: "duplicate-hex-literal",
        file: first.file,
        line: first.line,
        message: `${hex} assigned to multiple tokens in the same scope: ${names}`,
      });
    }

    for (let i = 0; i < hexDefs.length; i += 1) {
      for (let j = i + 1; j < hexDefs.length; j += 1) {
        const a = hexDefs[i];
        const b = hexDefs[j];
        if (!a || !b || a.hex === b.hex) continue;
        const d = rgbDistance(a.rgb, b.rgb);
        if (d <= NEAR_DUPE_RGB_DISTANCE) {
          findings.push({
            ruleId: "near-dupe-color",
            file: a.def.file,
            line: a.def.line,
            message: `${a.def.name} ${a.hex} ≈ ${b.def.name} ${b.hex} (Δ${d.toFixed(1)} ≤ ${String(NEAR_DUPE_RGB_DISTANCE)}) in scope ${a.def.scope}`,
          });
        }
      }
    }
  }

  const rootLiterals = defs.filter(
    (d) =>
      (d.scope === ":root" || d.file.includes("primitives.css")) &&
      parseHex(d.raw),
  );
  for (let i = 0; i < rootLiterals.length; i += 1) {
    for (let j = i + 1; j < rootLiterals.length; j += 1) {
      const a = rootLiterals[i];
      const b = rootLiterals[j];
      if (!a || !b) continue;
      const ra = parseHex(a.raw);
      const rb = parseHex(b.raw);
      if (!ra || !rb) continue;
      const ha = `#${ra.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
      const hb = `#${rb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
      if (ha === hb) continue;
      const d = rgbDistance(ra, rb);
      if (d > NEAR_DUPE_RGB_DISTANCE) continue;
      const already = findings.some(
        (f) =>
          f.ruleId === "near-dupe-color" &&
          f.message.includes(a.name) &&
          f.message.includes(b.name),
      );
      if (already) continue;
      findings.push({
        ruleId: "near-dupe-color",
        file: a.file,
        line: a.line,
        message: `${a.name} ${ha} ≈ ${b.name} ${hb} (Δ${d.toFixed(1)} ≤ ${String(NEAR_DUPE_RGB_DISTANCE)})`,
      });
    }
  }

  return findings;
}

function findSiteTierLeaks(
  siteFiles: string[],
  rootDir: string,
): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];
  const primitiveVar = /var\(\s*(--primitive-[a-zA-Z0-9-]+)/g;
  const fallbackHex = /var\(\s*--[a-zA-Z0-9-]+\s*,\s*(#[0-9a-fA-F]{3,8})\s*\)/g;
  const hexLiteral = /(^|[\s:,(])(#[0-9a-fA-F]{3,8})\b/g;

  for (const absolutePath of siteFiles) {
    const text = readFileSync(absolutePath, "utf8");
    const file = rel(rootDir, absolutePath);
    const lines = text.split("\n");

    lines.forEach((lineText, index) => {
      const line = index + 1;
      if (lineText.includes("url(") || lineText.trim().startsWith("/*")) return;

      primitiveVar.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = primitiveVar.exec(lineText)) !== null) {
        findings.push({
          ruleId: "site-reads-primitive",
          file,
          line,
          message: `site CSS reads primitive ${m[1] ?? ""} — use a semantic/component token`,
        });
      }

      fallbackHex.lastIndex = 0;
      while ((m = fallbackHex.exec(lineText)) !== null) {
        findings.push({
          ruleId: "site-var-fallback-hex",
          file,
          line,
          message: `site CSS uses hex fallback ${m[1] ?? ""} — remove fallback`,
        });
      }

      hexLiteral.lastIndex = 0;
      while ((m = hexLiteral.exec(lineText)) !== null) {
        const hex = m[2];
        if (!hex) continue;
        const before = lineText.slice(0, m.index);
        if (/var\([^)]*$/.test(before)) continue;
        findings.push({
          ruleId: "site-hex-literal",
          file,
          line,
          message: `site CSS contains hex literal ${hex} — route through a token`,
        });
      }
    });
  }

  return findings;
}

const RGB_CALL = /rgba?\(/gi;
const CHARCOAL_RGB = /rgb\(\s*23\s+25\s+28(?:\s*\/\s*[\d.]+)?\s*\)/g;
const BLACK_RGB = /rgb\(\s*0\s+0\s+0(?:\s*\/\s*[\d.]+)?\s*\)/g;
const THEME_ATTR = /\[data-theme\b/g;
const SEMANTIC_NAME = /^--(color|shadow|gradient)-/;

/**
 * Iterates non-comment lines in each site CSS file (shared by site-line scanners).
 */
function forEachSiteCssLine(
  siteFiles: string[],
  rootDir: string,
  visit: (ctx: { file: string; lineText: string; line: number }) => void,
): void {
  for (const absolutePath of siteFiles) {
    const text = readFileSync(absolutePath, "utf8");
    const file = rel(rootDir, absolutePath);
    const lines = text.split("\n");
    lines.forEach((lineText, index) => {
      if (lineText.trim().startsWith("/*")) return;
      visit({ file, lineText, line: index + 1 });
    });
  }
}

/**
 * Site CSS must not embed rgb()/rgba() — route through semantic tokens.
 * Does not scan themes.css (charcoal/black clones have dedicated rules).
 */
function findSiteRgbLiterals(
  siteFiles: string[],
  rootDir: string,
): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];
  forEachSiteCssLine(siteFiles, rootDir, ({ file, lineText, line }) => {
    RGB_CALL.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = RGB_CALL.exec(lineText)) !== null) {
      findings.push({
        ruleId: "site-rgb-literal",
        file,
        line,
        message: `site CSS contains ${m[0]}…) — use a semantic token`,
      });
    }
  });
  return findings;
}

/**
 * Site CSS must not branch on [data-theme=…]; switch values in themes.css.
 */
function findSiteThemeSelectors(
  siteFiles: string[],
  rootDir: string,
): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];
  forEachSiteCssLine(siteFiles, rootDir, ({ file, lineText, line }) => {
    THEME_ATTR.lastIndex = 0;
    if (!THEME_ATTR.test(lineText)) return;
    findings.push({
      ruleId: "site-theme-selector",
      file,
      line,
      message:
        "site CSS uses [data-theme=…] — express theme differences via tokens in themes.css",
    });
  });
  return findings;
}

function findRgbMatchesInFile(
  absolutePath: string,
  rootDir: string,
  pattern: RegExp,
  ruleId: "theme-charcoal-rgb" | "theme-black-rgb",
  label: string,
): DesignTokenFinding[] {
  const text = readFileSync(absolutePath, "utf8");
  const file = rel(rootDir, absolutePath);
  const findings: DesignTokenFinding[] = [];
  const lines = text.split("\n");
  lines.forEach((lineText, index) => {
    pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(lineText)) !== null) {
      findings.push({
        ruleId,
        file,
        line: index + 1,
        message: `${label}: ${m[0]} — derive from a primitive via color-mix/var()`,
      });
    }
  });
  return findings;
}

/** Charcoal channel clones in themes.css only (site charcoal → site-rgb-literal). */
function findThemeCharcoalRgb(
  themesFile: string,
  rootDir: string,
): DesignTokenFinding[] {
  return findRgbMatchesInFile(
    themesFile,
    rootDir,
    CHARCOAL_RGB,
    "theme-charcoal-rgb",
    "charcoal rgb clone in themes.css",
  );
}

/** Black rgb() in themes.css only (site black → site-rgb-literal). */
function findThemeBlackRgb(
  themesFile: string,
  rootDir: string,
): DesignTokenFinding[] {
  return findRgbMatchesInFile(
    themesFile,
    rootDir,
    BLACK_RGB,
    "theme-black-rgb",
    "black rgb() in themes.css",
  );
}

/** Bare #hex values on semantic tokens in themes.css. */
function findSemanticRawHex(defs: TokenDef[]): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];
  for (const def of defs) {
    if (!def.file.endsWith("tokens/themes.css")) continue;
    if (!parseHex(def.raw)) continue;
    findings.push({
      ruleId: "semantic-raw-hex",
      file: def.file,
      line: def.line,
      message: `${def.name}: ${def.raw.trim()} — move literal to primitives.css and alias with var(--primitive-*)`,
    });
  }
  return findings;
}

/** Semantic --color/--shadow/--gradient names must not live in primitives.css. */
function findPrimitiveHostsSemantic(defs: TokenDef[]): DesignTokenFinding[] {
  const findings: DesignTokenFinding[] = [];
  for (const def of defs) {
    if (!def.file.endsWith("tokens/primitives.css")) continue;
    if (!SEMANTIC_NAME.test(def.name)) continue;
    findings.push({
      ruleId: "primitive-hosts-semantic",
      file: def.file,
      line: def.line,
      message: `${def.name} is semantic but defined in primitives.css — move to themes.css`,
    });
  }
  return findings;
}

/**
 * Footer bg is charcoal in both themes (always-dark exception).
 * One finding only — not per footer text token.
 */
function findFooterAlwaysDark(defs: TokenDef[]): DesignTokenFinding[] {
  const footerBgs = defs.filter((d) => d.name === "--color-footer-bg");
  const light = footerBgs.find((d) => d.scope.includes('data-theme="light"'));
  const dark = footerBgs.find((d) => d.scope.includes('data-theme="dark"'));
  if (!light || !dark) return [];

  const sameCharcoal =
    light.raw.includes("primitive-charcoal") &&
    dark.raw.includes("primitive-charcoal");
  if (!sameCharcoal) return [];

  return [
    {
      ruleId: "footer-always-dark",
      file: dark.file,
      line: dark.line,
      message:
        "--color-footer-bg is charcoal in both themes (always-dark); diverges from --color-surface-inverse in dark",
    },
  ];
}
