/**
 * @file minimal glob matching for repo-relative paths (`**`, `*`).
 */

/**
 * Returns true when `posixPath` matches a glob pattern segment.
 *
 * @param posixPath - Forward-slash path relative to repo root.
 * @param pattern - Glob with `**` and `*` only.
 * @returns Whether the path matches the pattern.
 */
export function pathMatchesGlob(posixPath: string, pattern: string): boolean {
  const normalized = posixPath.replace(/\\/g, "/");
  const regex = globToRegExp(pattern);
  return regex.test(normalized);
}

function globToRegExp(pattern: string): RegExp {
  const parts = pattern.split("**").map((segment) =>
    segment
      .split("*")
      .map((chunk) => escapeRegExp(chunk))
      .join("[^/]*"),
  );
  const body = parts.join("(?:.*)");
  return new RegExp(`^${body}$`);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
