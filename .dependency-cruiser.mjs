/**
 * @file TREE.md — import boundaries for the three columns and the five UI levels.
 * Folder paths come from project.config.json.
 * An atom does not know a molecule. A molecule uses only atoms.
 * An organism uses atoms and molecules. A template arranges organisms.
 * The page fills the template, reads Data, and calls Logic.
 * Logic reads Data and does not paint a screen.
 * An atom, a molecule, an organism, and a template do not read Data and do not call Logic.
 */

import { readFileSync } from "node:fs";

const tree = JSON.parse(
  readFileSync(new URL("./project.config.json", import.meta.url), "utf8"),
);

const layers = {
  atoms: tree.ui.atoms,
  molecules: tree.ui.molecules,
  organisms: tree.ui.organisms,
  templates: tree.ui.templates,
  pages: tree.ui.pages,
  theme: tree.ui.theme,
  logic: tree.logic.root,
  data: tree.data.root,
};

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  forbidden: [
    boundary(
      "atom-does-not-know-a-higher-level",
      "atoms",
      "An atom does not know a molecule, an organism, a template, a page, Logic, or Data.",
    ),
    boundary(
      "molecule-uses-only-atoms",
      "molecules",
      "A molecule uses only atoms. It does not use another molecule, a higher UI level, Logic, or Data.",
    ),
    boundary(
      "organism-uses-atoms-and-molecules",
      "organisms",
      "An organism uses atoms and molecules. It does not use another organism, a template, a page, Logic, or Data.",
    ),
    boundary(
      "template-arranges-organisms",
      "templates",
      "A template arranges organisms. It does not use an atom, a molecule, another template, a page, Logic, or Data.",
    ),
    boundary(
      "page-fills-the-template",
      "pages",
      "The page fills the template. It does not reach past the template into an atom, a molecule, or an organism.",
    ),
    boundary(
      "logic-does-not-paint",
      "logic",
      "Logic reads Data and does not paint a screen.",
    ),
    {
      name: "page-does-not-read-data",
      severity: "error",
      comment:
        "The page calls Logic and fills the template. It does not import Data files.",
      from: { path: `^${escapePath(layers.pages)}/` },
      to: { path: `^${escapePath(layers.data)}/` },
    },
    {
      name: "template-does-not-read-data",
      severity: "error",
      comment: "A template arranges organisms. It does not read Data.",
      from: { path: `^${escapePath(layers.templates)}/` },
      to: { path: `^${escapePath(layers.data)}/` },
    },
    {
      name: "theme-and-components-do-not-read-data",
      severity: "error",
      comment:
        "UI below the page does not read Data. Only Logic reads JSON under content/.",
      from: {
        path: `^${escapePath(tree.src)}/(components|theme)/`,
      },
      to: { path: `^${escapePath(layers.data)}/` },
    },
    {
      name: "logic-does-not-import-ui",
      severity: "error",
      comment: "Logic does not import components, pages, or theme UI modules.",
      from: { path: `^${escapePath(layers.logic)}/` },
      to: {
        path: `^(${[
          folder(layers.atoms),
          folder(layers.molecules),
          folder(layers.organisms),
          folder(layers.templates),
          folder(layers.pages),
          folder(layers.theme),
        ].join("|")})`,
      },
    },
    {
      name: "only-logic-reads-content-json",
      severity: "error",
      comment:
        "JSON under content/ is read only in Logic. UI and pages must not import the content reader.",
      from: { pathNot: `^${escapePath(layers.logic)}/` },
      to: {
        path: `^${escapePath(layers.logic)}/shared/readContentJson`,
      },
    },
    {
      name: "logic-does-not-import-ui-packages",
      severity: "error",
      comment: "Logic does not import React or Next.",
      from: { path: `^${escapePath(layers.logic)}/` },
      to: { path: "(^|node_modules/)(react|react-dom|next)(/|$)" },
    },
    {
      name: "tailwind-config-reads-tokens",
      severity: "error",
      comment:
        "tailwind.config.ts is UI classes from the tokens. It does not import components, pages, Logic, or Data.",
      from: { path: `^${escapePath(tree.ui.tailwind)}$` },
      to: {
        path: `^(${["atoms", "molecules", "organisms", "templates", "pages", "logic", "data"].map((key) => folder(layers[key])).join("|")})`,
      },
    },
  ],
  options: {
    includeOnly: `^(${escapePath(tree.src)}/|${escapePath(tree.data.root)}/|${escapePath(tree.ui.tailwind)}$)`,
    exclude: { path: "(^|/)node_modules/" },
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
    },
  },
};

export default config;

/**
 * @param {string} name
 * @param {keyof typeof layers} fromKey
 * @param {string} comment
 */
function boundary(name, fromKey, comment) {
  const allowed = new Set(tree.mayImport[fromKey]);
  const denied = Object.keys(layers).filter((key) => !allowed.has(key));
  return {
    name,
    severity: "error",
    comment,
    from: { path: `^${escapePath(layers[fromKey])}/` },
    to: { path: `^(${denied.map((key) => folder(layers[key])).join("|")})` },
  };
}

/**
 * @param {string} value
 */
function folder(value) {
  return `${escapePath(value)}/`;
}

/**
 * @param {string} value
 */
function escapePath(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
