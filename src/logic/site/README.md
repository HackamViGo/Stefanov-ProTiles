# logic/site/

<!-- brief -->

- **Purpose:** Content parsers and string checks used on every public route
  (chrome, meta, navigation, shared field asserts).
- **Key files:** `assertContentStrings.ts` (`assertNonEmptyString`,
  `readRequiredStrings`), `parseChromeUi.ts`, `parseSiteMeta.ts`,
  `parseNavigation.ts`.
- **Incident:** jscpd assertNonEmptyString field chains → `readRequiredStrings`
  (kb:450ed136-df9b-46a6-b134-3e2a0d1a49b2)
- **Tests:** `pnpm exec vitest run tests/logic`.

<!-- /brief -->
