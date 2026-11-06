/**
 * @file Detect-only CSS file-ownership audit.
 * Partitioned from color/token rules — no overlapping findings.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import type { CssOwnershipFinding } from "./cssOwnershipTypes";

/**
 * Scans site CSS for selectors living in the wrong file.
 *
 * @param rootDir - Repository root.
 * @returns Ownership findings (empty when clean).
 */
export function scanCssOwnership(
  rootDir: string = process.cwd(),
): CssOwnershipFinding[] {
  const footerFile = path.join(rootDir, "src/theme/site/footer.css");
  return findFooterHostsForeignMedia(footerFile, rootDir);
}

function rel(rootDir: string, absolute: string): string {
  return path.relative(rootDir, absolute).split(path.sep).join("/");
}

/**
 * Each @media block in footer.css that styles non-footer selectors → 1 finding.
 * Overlap with token/color rules: none (structure only).
 */
function findFooterHostsForeignMedia(
  absolutePath: string,
  rootDir: string,
): CssOwnershipFinding[] {
  const text = readFileSync(absolutePath, "utf8");
  const file = rel(rootDir, absolutePath);
  const findings: CssOwnershipFinding[] = [];

  const mediaRe = /@media\s*([^{]+)\{/g;
  let mediaMatch: RegExpExecArray | null;
  while ((mediaMatch = mediaRe.exec(text)) !== null) {
    const mediaStart = mediaMatch.index;
    const bodyStart = mediaRe.lastIndex;
    const bodyEnd = findMatchingBrace(text, bodyStart - 1);
    if (bodyEnd < 0) continue;
    const body = text
      .slice(bodyStart, bodyEnd)
      .replace(/\/\*[\s\S]*?\*\//g, "");
    const foreign = foreignSelectorsInMediaBody(body);
    if (foreign.length === 0) continue;

    const line = text.slice(0, mediaStart).split("\n").length;
    const query = mediaMatch[1]?.trim().replace(/\s+/g, " ") ?? "";
    findings.push({
      ruleId: "footer-hosts-foreign-media",
      file,
      line,
      message: `@media ${query} in footer.css styles non-footer selectors (${foreign.join(", ")}) — move to the owning site CSS file`,
    });
  }

  return findings;
}

function findMatchingBrace(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Collect unique non-footer selector roots inside a media body.
 */
function foreignSelectorsInMediaBody(body: string): string[] {
  const foreign = new Set<string>();
  const ruleRe = /([^{}@]+)\{[^{}]*\}/g;
  let ruleMatch: RegExpExecArray | null;
  while ((ruleMatch = ruleRe.exec(body)) !== null) {
    const selectorList = ruleMatch[1]?.trim() ?? "";
    if (selectorList === "") continue;
    for (const rawSel of selectorList.split(",")) {
      const sel = rawSel.trim().replace(/\s+/g, " ");
      if (sel === "" || isFooterOwnedSelector(sel)) continue;
      const root = selectorRoot(sel);
      foreign.add(root);
    }
  }
  return [...foreign].sort();
}

function isFooterOwnedSelector(sel: string): boolean {
  return (
    sel === ".footer" ||
    sel.startsWith(".footer ") ||
    sel.startsWith(".footer.") ||
    sel.startsWith(".footer__") ||
    sel.startsWith(".footer-")
  );
}

function selectorRoot(sel: string): string {
  if (sel === "*" || sel.startsWith("*")) return "*";
  const m = sel.match(/^(\.[a-zA-Z0-9_-]+)/);
  return m?.[1] ?? sel.split(/\s+/)[0] ?? sel;
}
