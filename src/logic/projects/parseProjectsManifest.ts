/**
 * @file validates content/projects/manifest.json.
 * @see content/projects/manifest.schema.yaml
 */

import { assertNonEmptyString } from "../site/assertContentStrings";

/** One raster row discovered on disk or merged into the view model. */
export type ManifestGalleryImage = {
  /** Stable frame id (filename stem). */
  id: string;
  /** Public path under /media. */
  src: string;
  /** Accessible alt text. */
  alt: string;
  /** Pixel width. */
  width: number;
  /** Pixel height. */
  height: number;
  /** Optional lightbox caption. */
  caption?: string;
};

/** One project row in manifest.json (copy only; media from disk). */
export type ManifestProjectEntry = {
  /** Stable collection id. */
  id: string;
  /** URL slug segment. */
  slug: string;
  /** Accordion title. */
  title: string;
  /** Secondary line under title. */
  subtitle: string;
  /** Alt for cover / hero frame. */
  coverAlt: string;
};

type ManifestGalleryChrome = {
  /** Back control label. */
  backLabel: string;
  /** Lightbox close label. */
  closeLightboxLabel: string;
  /** Previous image control label. */
  prevImageLabel: string;
  /** Next image control label. */
  nextImageLabel: string;
};

/** Parsed manifest root. */
export type ProjectsManifest = {
  /** Overlay chrome strings. */
  chrome: ManifestGalleryChrome;
  /** Registered project rows. */
  projects: ManifestProjectEntry[];
};

const SLUG_PATTERN = /^[a-z][a-z0-9-]*$/;

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

function assertOnlyKeys(
  record: Record<string, unknown>,
  allowed: readonly string[],
  label: string,
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      throw new Error(`${label} has unknown field "${key}"`);
    }
  }
}

function parseChrome(raw: unknown): ManifestGalleryChrome {
  const path = "manifest.json chrome";
  const record = assertRecord(raw, path);
  assertOnlyKeys(
    record,
    ["backLabel", "closeLightboxLabel", "prevImageLabel", "nextImageLabel"],
    path,
  );
  const backLabel = record["backLabel"];
  const closeLightboxLabel = record["closeLightboxLabel"];
  const prevImageLabel = record["prevImageLabel"];
  const nextImageLabel = record["nextImageLabel"];
  assertNonEmptyString(backLabel, `${path}.backLabel`);
  assertNonEmptyString(closeLightboxLabel, `${path}.closeLightboxLabel`);
  assertNonEmptyString(prevImageLabel, `${path}.prevImageLabel`);
  assertNonEmptyString(nextImageLabel, `${path}.nextImageLabel`);
  return {
    backLabel,
    closeLightboxLabel,
    prevImageLabel,
    nextImageLabel,
  };
}

function parseProjectEntry(raw: unknown, index: number): ManifestProjectEntry {
  const path = `manifest.json projects[${String(index)}]`;
  const record = assertRecord(raw, path);
  assertOnlyKeys(record, ["id", "slug", "title", "subtitle", "coverAlt"], path);
  assertNonEmptyString(record["id"], `${path}.id`);
  assertNonEmptyString(record["slug"], `${path}.slug`);
  if (!SLUG_PATTERN.test(record["slug"])) {
    throw new Error(`${path}.slug must match ${SLUG_PATTERN.source}`);
  }
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["subtitle"], `${path}.subtitle`);
  assertNonEmptyString(record["coverAlt"], `${path}.coverAlt`);
  return {
    id: record["id"],
    slug: record["slug"],
    title: record["title"],
    subtitle: record["subtitle"],
    coverAlt: record["coverAlt"],
  };
}

/**
 * Parses projects/manifest.json after structural checks.
 *
 * @param raw - Parsed manifest JSON.
 * @returns Validated manifest rows.
 * @throws {Error} When shape or required strings are invalid.
 */
export function parseProjectsManifest(raw: unknown): ProjectsManifest {
  const root = assertRecord(raw, "manifest.json");
  assertOnlyKeys(root, ["chrome", "projects"], "manifest.json");
  const chrome = parseChrome(root["chrome"]);
  const projectsRaw = root["projects"];
  if (!Array.isArray(projectsRaw)) {
    throw new Error("manifest.json projects must be an array");
  }
  const projects = projectsRaw.map((entry, index) =>
    parseProjectEntry(entry, index),
  );
  return { chrome, projects };
}
