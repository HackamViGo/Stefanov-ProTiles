# scripts/editorconfig-check/

<!-- brief -->

- **Purpose:** Enforce `.editorconfig` on tracked text (charset/LF/final
  newline; indent multiples for code; skip JSDoc star lines).
- **Key files:** `check-editorconfig.ts`.
- **Incident:** EditorConfig existed but CI never ran it → scanner
  (kb:8932d6a1-6250-4ef1-97f6-7e70b94352d6)
- **Incident:** jscpd CLI bootstrap clone with secrets/actionlint →
  `runCheckMain`/`invokeIfCli` (kb:0764b05f-dace-45c4-86d4-e3ed69d6cc78)
- **Tests:** `pnpm exec vitest run tests/gates/editorconfigCheck.test.ts`

<!-- /brief -->
