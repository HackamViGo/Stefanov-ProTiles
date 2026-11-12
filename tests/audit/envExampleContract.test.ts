/**
 * @file app env keys in `.env.example` stay aligned with `src/env.d.ts`.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ENV_D_TS = "src/env.d.ts";
const ENV_EXAMPLE = ".env.example";

/** App-scoped keys declared on `ProcessEnv` (not local tooling vars). */
const APP_ENV_KEYS = [
  "NEXT_PUBLIC_CONTACT_EMAIL",
  "NEXT_PUBLIC_CONTACT_PHONE",
  "INQUIRY_WEBHOOK_URL",
] as const;

function parseEnvExampleKeys(source: string): Set<string> {
  const keys = new Set<string>();
  for (const line of source.split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    keys.add(trimmed.slice(0, eq).trim());
  }
  return keys;
}

describe("app environment example contract", () => {
  it("lists every app ProcessEnv key in .env.example", () => {
    const example = readFileSync(ENV_EXAMPLE, "utf8");
    const declared = readFileSync(ENV_D_TS, "utf8");
    for (const key of APP_ENV_KEYS) {
      expect(declared, `${key} missing from ${ENV_D_TS}`).toContain(key);
      expect(
        parseEnvExampleKeys(example),
        `${key} missing from ${ENV_EXAMPLE}`,
      ).toContain(key);
    }
  });
});
