# hooks/

- **Purpose:** client behavior (state, effects, events) for UI components,
  grouped by route: `site/`, `contacts/`, `projects/`, `shared/`, `calculator/`
  (has its own README).
- **Key files:** `site/useThemeChoice.ts`, `site/ThemeBootInlineScript.tsx`
  (theme boot script), `site/useMobileHeaderNav.ts`,
  `contacts/useInquiryForm.ts`, `shared/useBeforeAfterSlider.ts`.
- **Trap:** hooks must not import `src/logic`; take types from `src/contracts`.
- **Trap:** the theme boot script runs under the CSP nonce; changes there need
  the e2e theme/hydration specs.
- **Trap:** `projects/` caps: 200 lines per file, 85 per function (`.ts`). No
  barrel `index.ts`.
- **Tests:** `pnpm exec vitest run tests/hooks tests/ui`, `pnpm run test:e2e`
  (needs build).
