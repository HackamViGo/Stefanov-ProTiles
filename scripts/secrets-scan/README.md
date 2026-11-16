# scripts/secrets-scan/

<!-- brief -->

- **Purpose:** Fail the gate when tracked text files contain private keys,
  `AKIA` AWS ids, or webhook URLs with embedded tokens.
- **Key files:** `scan-secrets.ts` (patterns + allowlist note requirement).
- **Incident:** docs forbade secrets but no scanner on `git ls-files` → add
  tier-2 scan (kb:8c7d34c2-b9a4-435d-a108-50dc205ca90b)
- **Incident:** jscpd CLI bootstrap clone with editorconfig/actionlint →
  `runCheckMain`/`invokeIfCli` (kb:0764b05f-dace-45c4-86d4-e3ed69d6cc78)
- **Tests:** `pnpm exec vitest run tests/gates/secretsScan.test.ts`

<!-- /brief -->
