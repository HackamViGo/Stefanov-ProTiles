/**
 * @file Shared helper: extract non-URL markdown `](...)` link targets.
 */

/**
 * Extracts non-URL markdown link targets from inline `](...)` syntax.
 *
 * @param markdown - Markdown source to scan.
 * @returns Href path strings without fragment or query.
 */
export function markdownHrefPaths(markdown: string): string[] {
  const paths: string[] = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(markdown)) !== null) {
    const href = match[1]?.trim() ?? "";
    if (href.startsWith("http://") || href.startsWith("https://")) continue;
    if (href.startsWith("#")) continue;
    if (href.includes("://")) continue;
    const stripped = (href.split("#")[0] ?? href).split("?")[0] ?? href;
    paths.push(stripped.trim());
  }
  return paths;
}
