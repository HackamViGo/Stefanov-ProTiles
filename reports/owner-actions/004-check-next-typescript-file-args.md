---
kind: runbook
id: owner-action-next-typescript-file-args
title: "Owner action: optional file args for check-next-typescript"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: `scripts/check-next-typescript.ts` file args (optional)

Protected gate script. **Not required** for orchestration to ship: tier 1
already skips `check:next-typescript` unless `src/app/**` or a `"use client"`
file changed; tier 2 always runs the full check (~94 s).

If you want faster tier-1 subset diagnostics (~19 s for 42 boundary files after
program bind):

1. Add CLI `--files` / `--only-client-boundaries` that still builds the
   LanguageService once, but only calls `getSemanticDiagnostics` on the filtered
   list.
2. Keep default (no args) = today’s full `src/**` scan.
3. Do not skip the full scan at tier 2.

Measured: program bind ~1.4 s; per-file semantic loop dominates (~76 s full /
~19 s subset).
