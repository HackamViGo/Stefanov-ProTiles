/**
 * @file rejects dangerous href values from marketing JSON.
 */

/**
 * Allows same-origin app paths, `mailto:`, and `tel:` links only.
 *
 * @param href - Href from content JSON.
 * @param path - Error label prefix.
 * @throws {Error} When the href is not permitted.
 */
export function assertSafeSiteHref(href: string, path: string): void {
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return;
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("mailto:") || lower.startsWith("tel:")) {
    return;
  }
  throw new Error(
    `${path} must be a site-relative path, mailto:, or tel: (got ${href})`,
  );
}

/**
 * Restricts catalog image paths to first-party media under `public/`.
 *
 * @param photoSrc - Image path from JSON.
 * @param path - Error label prefix.
 * @throws {Error} When the path is outside `/media/`.
 */
export function assertSiteMediaPath(photoSrc: string, path: string): void {
  if (!photoSrc.startsWith("/media/")) {
    throw new Error(`${path} must start with /media/`);
  }
  if (photoSrc.includes("..")) {
    throw new Error(`${path} must not contain ..`);
  }
}
