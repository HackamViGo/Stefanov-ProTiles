# scripts/tools/

<!-- brief -->

- **Purpose:** Host-independent CLI helpers for gate tooling (actionlint binary
  pin, scanners not under `scripts/check-*`).
- **Key files:** `ensure-actionlint.ts` (download pinned actionlint into
  `.tmp/tools/actionlint`).
- **Incident:** strict-guardrails-22 needs a pinned actionlint binary without a
  global Go install → ensure script with version + sha256 constants
  (kb:655c450e-c60c-48e3-aa52-7f977975b020)
- **Incident:** jscpd CLI bootstrap clone with editorconfig/secrets →
  `runCheckMain`/`invokeIfCli` (kb:0764b05f-dace-45c4-86d4-e3ed69d6cc78)
- **Tests:** `pnpm exec vitest run tests/gates/ensureActionlintContract.test.ts`

<!-- /brief -->
