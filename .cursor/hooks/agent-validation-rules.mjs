/**
 * Map agent-edited repo paths to package.json script names (npm run <name>).
 */

/** @typedef {{ id: string, match: (repoPath: string) => boolean, scripts: string[] }} ValidationRule */

/** @type {ValidationRule[]} */
export const VALIDATION_RULES = [
  {
    id: "typescript",
    match: (p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"),
    scripts: ["typecheck", "lint:eslint", "check:tsdoc"],
  },
  {
    id: "css",
    match: (p) => p.endsWith(".css"),
    scripts: ["lint:css"],
  },
  {
    id: "content-json",
    match: (p) => p.startsWith("content/") && p.endsWith(".json"),
    scripts: ["audit:localize"],
  },
  {
    id: "theme",
    match: (p) => p.startsWith("src/theme/"),
    scripts: ["audit:design-tokens"],
  },
  {
    id: "markdown-docs",
    match: (p) =>
      p.endsWith(".md") &&
      !p.startsWith(".cursor/") &&
      p !== "AGENTS.md" &&
      !/\/README\.md$/i.test(p),
    scripts: ["check:frontmatter"],
  },
];

/** Scripts run in this order when several rules match. */
export const VALIDATION_SCRIPT_ORDER = [
  "check:frontmatter",
  "audit:localize",
  "audit:design-tokens",
  "lint:css",
  "typecheck",
  "lint:eslint",
  "arch",
  "check:tsdoc",
  "test:tsdoc",
  "test:audit",
];

/**
 * @param {string[]} repoPaths
 * @param {string[]} knownScripts from package.json
 * @returns {string[]}
 */
export function resolveValidationScripts(repoPaths, knownScripts) {
  const known = new Set(knownScripts);
  /** @type {Set<string>} */
  const scripts = new Set();

  for (const repoPath of repoPaths) {
    for (const rule of VALIDATION_RULES) {
      if (!rule.match(repoPath)) continue;
      for (const name of rule.scripts) {
        if (known.has(name)) scripts.add(name);
      }
    }
  }

  const orderIndex = new Map(
    VALIDATION_SCRIPT_ORDER.map((name, index) => [name, index]),
  );
  return [...scripts].sort((a, b) => {
    const ia = orderIndex.get(a) ?? 999;
    const ib = orderIndex.get(b) ?? 999;
    if (ia !== ib) return ia - ib;
    return a.localeCompare(b);
  });
}
