/**
 * @file Fails closed when GitHub `main` branch protection is missing or unreachable.
 */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** Result of a branch-protection probe. */
export type ProtectionResult = {
  /** True only when the API confirms protection exists. */
  ok: boolean;
  /** Human-readable outcome. */
  message: string;
  /** HTTP status when the API responded. */
  httpStatus?: number;
};

/**
 * Resolves `owner/repo` from `git remote get-url origin`.
 *
 * @param repoRoot - Repository root.
 * @returns owner/repo or null.
 */
export function resolveGithubRepo(
  repoRoot: string,
): { owner: string; repo: string } | null {
  const result = spawnSync("git", ["remote", "get-url", "origin"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) return null;
  const url = (result.stdout || "").trim();
  const match = url.match(
    /github\.com[:/](?<owner>[^/]+)\/(?<repo>[^/.]+?)(?:\.git)?$/i,
  );
  const owner = match?.groups?.["owner"];
  const repo = match?.groups?.["repo"];
  if (!owner || !repo) return null;
  return { owner, repo };
}

/**
 * Checks branch protection via the GitHub API. Never returns ok on 403/network.
 *
 * @param options - Owner/repo and optional fetch impl / token.
 * @returns Result (ok only when protection exists).
 */
export async function checkGithubProtection(options: {
  owner: string;
  repo: string;
  branch?: string;
  token?: string;
  fetchImpl?: typeof fetch;
}): Promise<ProtectionResult> {
  const branch = options.branch ?? "main";
  const fetchImpl = options.fetchImpl ?? fetch;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "stefanov-protiles-github-protection",
  };
  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }
  const url = `https://api.github.com/repos/${options.owner}/${options.repo}/branches/${branch}/protection`;
  try {
    const response = await fetchImpl(url, { headers });
    if (response.status === 200) {
      return {
        ok: true,
        message: `protection present on ${branch}`,
        httpStatus: 200,
      };
    }
    if (response.status === 401) {
      return {
        ok: false,
        message:
          "GitHub API returned 401 for branch protection (missing or invalid token). Fail closed.",
        httpStatus: 401,
      };
    }
    if (response.status === 403) {
      return {
        ok: false,
        message:
          "GitHub API returned 403 for branch protection (plan limit or insufficient permissions). Fail closed.",
        httpStatus: 403,
      };
    }
    if (response.status === 404) {
      return {
        ok: false,
        message: `No branch protection on ${branch} (HTTP 404).`,
        httpStatus: 404,
      };
    }
    return {
      ok: false,
      message: `Unexpected HTTP ${String(response.status)} from protection API.`,
      httpStatus: response.status,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      message: `Network/error calling protection API: ${detail}`,
    };
  }
}

async function main(): Promise<void> {
  const repoRoot = process.cwd();
  const resolved = resolveGithubRepo(repoRoot);
  if (!resolved) {
    process.stderr.write(
      "check-github-protection: cannot resolve github.com owner/repo from origin\n",
    );
    process.exit(1);
  }
  const token = process.env["GITHUB_TOKEN"] ?? process.env["GH_TOKEN"];
  const result = await checkGithubProtection({
    owner: resolved.owner,
    repo: resolved.repo,
    ...(token !== undefined ? { token } : {}),
  });
  process.stderr.write(`check-github-protection: ${result.message}\n`);
  process.exit(result.ok ? 0 : 1);
}

const entry = process.argv[1];
if (entry !== undefined && fileURLToPath(import.meta.url) === entry) {
  main().catch((error: unknown) => {
    process.stderr.write(`check-github-protection: ${String(error)}\n`);
    process.exit(1);
  });
}
