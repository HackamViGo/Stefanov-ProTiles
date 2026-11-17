# scripts/cli/

<!-- brief -->

- **Purpose:** Shared CLI entry helpers for root `check-*.ts` scripts (try/catch
  OK line + import.meta CLI guard) and recursive directory walks.
- **Key files:** `runCheckCli.ts` (`runCheckMain`, `invokeIfCli`),
  `walkDirectory.ts`.
- **Incident:** jscpd clones of isCliEntry + catch/exit/OK across check scripts
  → extract helpers (kb:0764b05f-dace-45c4-86d4-e3ed69d6cc78)
- **Incident:** jscpd walkFiles preamble bypass ↔ former inventory gate →
  `walkDirectory.ts` (kb:b0e18693-34bd-4d2b-9ecd-247747f57f5b)
- **Tests:** exercised via existing `tests/gates/*` that import `main` from
  check scripts; re-check with `pnpm run lint:dup`.

<!-- /brief -->
