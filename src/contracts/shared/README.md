# contracts/shared/

<!-- brief -->

- **Purpose:** Pure helpers used by more than one slug (and by Logic via
  contracts), not site chrome and not a single URL.
- **Key files:** `assertJsonRecord.ts` (JSON object shape check for parsers).
- **Incident:** jscpd assertRecord clones across Logic/contracts parsers →
  shared `assertJsonRecord` (kb:874bef01-9baf-4f7b-8986-8be1b88a1b0d)
- **Tests:** `pnpm exec vitest run tests/contracts` (consumers); re-check with
  `pnpm exec jscpd --config .jscpd.json --min-lines 3 --min-tokens 20
--threshold 0`.

<!-- /brief -->
