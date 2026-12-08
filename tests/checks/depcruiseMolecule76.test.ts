/**
 * @file C2-1 — dependency-cruiser issue #76 molecule edge rules.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

import { makeTempDir } from "../helpers/tempDir";

const REPO_ROOT = process.cwd();
const DEPCRUISE_CONFIG = join(REPO_ROOT, ".dependency-cruiser.cjs");
const TS_CONFIG = join(REPO_ROOT, "tsconfig.json");

function runDepcruise(repoRoot: string): {
  status: number | null;
  out: string;
} {
  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "depcruise",
      "src",
      "--config",
      DEPCRUISE_CONFIG,
      "--ts-config",
      TS_CONFIG,
      "--output-type",
      "err",
    ],
    { cwd: repoRoot, encoding: "utf8" },
  );
  return {
    status: result.status,
    out: `${result.stdout}\n${result.stderr}`,
  };
}

function writeProjectMasonryFixtures(
  repoRoot: string,
  files: Record<string, string>,
): void {
  const projectsDir = join(repoRoot, "src/ui/components/molecules/projects");
  mkdirSync(projectsDir, { recursive: true });
  for (const [name, body] of Object.entries(files)) {
    writeFileSync(join(projectsDir, name), body);
  }
}

// spec: C2-1
it("dependency-cruiser allows the issue #76 ProjectMasonryOverlay→ProjectMasonryTile edge", () => {
  const repo = makeTempDir("depcruise-molecule76-ok-");
  writeProjectMasonryFixtures(repo, {
    "ProjectMasonryTile.tsx": `export function ProjectMasonryTile(): null {
  return null;
}
`,
    "ProjectMasonryOverlay.tsx": `import { ProjectMasonryTile } from "./ProjectMasonryTile";
export function ProjectMasonryOverlay(): null {
  return null;
}
`,
  });
  const { status, out } = runDepcruise(repo);
  expect(status).toBe(0);
  expect(out).toContain("no dependency violations found");
});

// spec: C2-1
it("dependency-cruiser rejects a crossed molecule import from ProjectMasonryOverlay", () => {
  const repo = makeTempDir("depcruise-molecule76-bad-");
  writeProjectMasonryFixtures(repo, {
    "ProjectMasonryTile.tsx": `export function ProjectMasonryTile(): null {
  return null;
}
`,
    "BadCrossMolecule.tsx": `export function BadCrossMolecule(): null {
  return null;
}
`,
    "ProjectMasonryOverlay.tsx": `import { BadCrossMolecule } from "./BadCrossMolecule";
export function ProjectMasonryOverlay(): null {
  return null;
}
`,
  });
  const { status, out } = runDepcruise(repo);
  expect(status).not.toBe(0);
  expect(out).toContain(
    "issue-76-project-masonry-overlay-to-project-masonry-tile",
  );
});

const nullComponent = (name: string): string =>
  `export function ${name}(): null {\n  return null;\n}\n`;

const importing = (name: string, target: string): string =>
  `import { ${target} } from "./${target}";\n` + nullComponent(name);

/** One molecule importing another; depcruise output for that edge only. */
function cruiseEdge(prefix: string, from: string, to: string) {
  const repo = makeTempDir(prefix);
  writeProjectMasonryFixtures(repo, {
    [`${to}.tsx`]: nullComponent(to),
    [`${from}.tsx`]: importing(from, to),
  });
  return runDepcruise(repo);
}

// spec: C2-1
it("dependency-cruiser allows the issue #76 ProjectGalleryAccordion→ProjectAccordionStrip edge", () => {
  const { status, out } = cruiseEdge(
    "depcruise-molecule76-acc-ok-",
    "ProjectGalleryAccordion",
    "ProjectAccordionStrip",
  );
  expect(status).toBe(0);
  expect(out).toContain("no dependency violations found");
});

// spec: C2-1
it("dependency-cruiser rejects ProjectMasonryOverlay→ProjectAccordionStrip (crossed pair)", () => {
  const { status, out } = cruiseEdge(
    "depcruise-molecule76-cross1-",
    "ProjectMasonryOverlay",
    "ProjectAccordionStrip",
  );
  expect(status).not.toBe(0);
  expect(out).toContain(
    "issue-76-project-masonry-overlay-to-project-masonry-tile",
  );
});

// spec: C2-1
it("dependency-cruiser rejects ProjectGalleryAccordion→ProjectMasonryTile (crossed pair)", () => {
  const { status, out } = cruiseEdge(
    "depcruise-molecule76-cross2-",
    "ProjectGalleryAccordion",
    "ProjectMasonryTile",
  );
  expect(status).not.toBe(0);
  expect(out).toMatch(/issue-76-project-gallery-accordion/);
});

// spec: C2-1
it("dependency-cruiser rejects any other molecule importing a molecule", () => {
  const { status, out } = cruiseEdge(
    "depcruise-molecule76-other-",
    "OtherMolecule",
    "ProjectMasonryTile",
  );
  expect(status).not.toBe(0);
  expect(out).toContain("molecule-imports-atoms-only");
});
