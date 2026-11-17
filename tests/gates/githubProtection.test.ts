/**
 * @file Fail-closed fixtures for the separate GitHub protection check.
 */

import { describe, expect, it } from "vitest";
import { checkGithubProtection } from "../../scripts/github-protection/check-github-protection";

describe("github protection check", () => {
  it("returns not ok on HTTP 401 with token message", async () => {
    const result = await checkGithubProtection({
      owner: "o",
      repo: "r",
      fetchImpl: () =>
        Promise.resolve(new Response("bad token", { status: 401 })),
    });
    expect(result.ok).toBe(false);
    expect(result.httpStatus).toBe(401);
    expect(result.message).toMatch(/401/i);
    expect(result.message).toMatch(/token/i);
  });

  it("returns not ok on HTTP 403 with plan message", async () => {
    const result = await checkGithubProtection({
      owner: "o",
      repo: "r",
      fetchImpl: () =>
        Promise.resolve(new Response("upgrade", { status: 403 })),
    });
    expect(result.ok).toBe(false);
    expect(result.httpStatus).toBe(403);
    expect(result.message).toMatch(/403/i);
    expect(result.message).toMatch(/plan|permission/i);
  });

  it("returns not ok on network failure", async () => {
    const result = await checkGithubProtection({
      owner: "o",
      repo: "r",
      fetchImpl: () => Promise.reject(new Error("offline")),
    });
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/offline|Network/i);
  });

  it("returns ok only on HTTP 200", async () => {
    const result = await checkGithubProtection({
      owner: "o",
      repo: "r",
      fetchImpl: () =>
        Promise.resolve(
          new Response("{}", {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        ),
    });
    expect(result.ok).toBe(true);
  });
});
