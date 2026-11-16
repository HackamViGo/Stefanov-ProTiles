/**
 * @file Stop hook fail-closed stdin + decideStopFollowup streak sequences.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const TRACKED_STOP = join(ROOT, "scripts", "cursor-hooks", "agent-stop.mjs");
const DECISION = join(
  ROOT,
  "scripts",
  "cursor-hooks",
  "agent-stop-decision.mjs",
);

describe("stop hook fail closed", () => {
  it("exits non-zero when stdin is not valid JSON", () => {
    expect(existsSync(TRACKED_STOP), "tracked stop hook missing").toBe(true);
    const result = spawnSync("node", [TRACKED_STOP], {
      cwd: ROOT,
      encoding: "utf8",
      input: "{not-json",
    });
    // Strict guardrails 22 §09: catch must exit non-zero (fail closed).
    expect(result.status, result.stdout + result.stderr).not.toBe(0);
  });
});

describe("decideStopFollowup streak", () => {
  it("fail → followup; same fail → silent; success → reset; new fail → followup", async () => {
    const mod = (await import(pathToFileURL(DECISION).href)) as {
      decideStopFollowup: (input: {
        ok: boolean;
        fingerprint: string;
        prior: {
          followupSent?: boolean;
          failedFingerprint?: string | null;
        } | null;
      }) => {
        kind: "silent" | "followup";
        followupSent: boolean;
        failedFingerprint: string | null;
      };
    };
    const { decideStopFollowup } = mod;
    const fp1 = "fp-fail-1";
    const fp2 = "fp-fail-2";

    const firstFail = decideStopFollowup({
      ok: false,
      fingerprint: fp1,
      prior: null,
    });
    expect(firstFail.kind).toBe("followup");
    expect(firstFail.followupSent).toBe(true);
    expect(firstFail.failedFingerprint).toBe(fp1);

    const sameFail = decideStopFollowup({
      ok: false,
      fingerprint: fp1,
      prior: {
        followupSent: firstFail.followupSent,
        failedFingerprint: firstFail.failedFingerprint,
      },
    });
    expect(sameFail.kind).toBe("silent");
    expect(sameFail.followupSent).toBe(true);

    const success = decideStopFollowup({
      ok: true,
      fingerprint: "fp-ok",
      prior: {
        followupSent: sameFail.followupSent,
        failedFingerprint: sameFail.failedFingerprint,
      },
    });
    expect(success.kind).toBe("silent");
    expect(success.followupSent).toBe(false);
    expect(success.failedFingerprint).toBeNull();

    const newFail = decideStopFollowup({
      ok: false,
      fingerprint: fp2,
      prior: {
        followupSent: success.followupSent,
        failedFingerprint: success.failedFingerprint,
      },
    });
    expect(newFail.kind).toBe("followup");
    expect(newFail.followupSent).toBe(true);
    expect(newFail.failedFingerprint).toBe(fp2);
  });
});
