---
paths:
  - "scripts/**"
  - "tests/**"
---

# scripts/ (gates) and tests/

Start at: `package.json` → `scripts` for the command, then the file it runs.
What each gate checks: `docs/reference/gates.md`.

- Every test names its rule with `// spec: <ID>`.
- Folders: `tests/checks/` (gate scripts), `tests/logic/`, `tests/ui/`,
  `tests/e2e/` (CI only). Temp git repos: `tests/helpers/`.
- Frontmatter: `runbook` and `decision` schemas reject placeholder ids and
  extra keys (use `standard` for custom keys). `related:` must not point to a
  path that is missing on a fresh clone.
- A new script reuses `scripts/cli/runCheckCli.ts`.

Check with: `pnpm exec vitest run tests/checks`.
