/**
 * @file Denial copy must forbid both reading and changing safeguarded paths.
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const GUARD = join(ROOT, "scripts/cursor-hooks/agent-safeguard-guard.mjs");

describe("safeguard denial copy", () => {
  it("mentions both reading and changing in the deny payload", () => {
    const payload = JSON.stringify({
      tool_name: "Write",
      tool_input: { path: join(ROOT, "package.json") },
    });
    const result = spawnSync(process.execPath, [GUARD], {
      cwd: ROOT,
      encoding: "utf8",
      input: payload,
    });
    expect(result.status).not.toBe(0);
    const body = `${result.stdout}${result.stderr}`;
    expect(body).toMatch(/четенето/i);
    expect(body).toMatch(/промяната/i);
  });
});
