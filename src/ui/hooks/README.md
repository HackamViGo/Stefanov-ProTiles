# hooks/

- **Purpose:** client behavior (state, effects, events) for UI components,
  grouped by route: `site/`, `contacts/`, `projects/`, `services/`, `shared/`,
  `calculator/`.
- **Key files:** `site/useThemeChoice.ts`, `site/ThemeBootInlineScript.tsx`
  (theme boot script), `site/useMobileHeaderNav.ts`,
  `contacts/useContactForm.ts`, `shared/useCoarsePointer.ts`,
  `shared/useContactCallBubble.ts`, `shared/useBeforeAfterSlider.ts`.
- **Calculator:** two public hooks, `calculator/useQuestionBoard.ts` and
  `calculator/useSummaryBoard.ts` (`C3-11`); internals in `questionBoard/` and
  `summaryBoard/`. Rules: `ARCHITECTURE.md` (Calculator hooks).
- **Trap:** hooks must not import `src/logic`; take types from `src/contracts`.
- **Trap:** the theme boot script runs under the CSP nonce; changes there need
  the e2e theme/hydration specs.
- **Trap:** ESLint size caps: see
  `eslint.config.mjs`. No
  barrel `index.ts`.
- **Tests:** `pnpm exec vitest run tests/hooks tests/ui`, `pnpm run test:e2e`
  (needs build).
