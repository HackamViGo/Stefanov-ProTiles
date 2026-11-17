# scripts/github-protection/

<!-- brief -->

- **Purpose:** Separate CLI that fails closed when GitHub branch protection on
  `main` is missing or the API returns 403/network errors. Never wired into
  `pnpm run check`, Husky, or Vercel.
- **Key files:** `check-github-protection.ts`.
- **Incident:** embedding protection check in tier 2 broke offline/local commits
  → keep as `check:github-protection` only
  (kb:711da5d7-0727-4ea2-b1f5-442d765a3706)
- **Tests:** `pnpm exec vitest run tests/gates/githubProtection.test.ts`

<!-- /brief -->
