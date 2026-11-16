# CSS audit

Detect-only checks for design tokens and site CSS architecture. **Never writes
CSS.**

## What lives here

| File                   | Role                                                                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `scanDesignTokens.ts`  | Unused tokens, near-dupe colours, presentation CSS tier leaks (`site/` + `projects/`), semantic raw hex, hero tokens in primitives, `[data-theme]` in presentation CSS, always-dark footer |
| `designTokenTypes.ts`  | Finding types + formatter for token scan                                                                                                                                                   |
| `scanCssOwnership.ts`  | Non-footer selectors hosted inside `footer.css` `@media` blocks                                                                                                                            |
| `cssOwnershipTypes.ts` | Finding types + formatter for ownership scan                                                                                                                                               |
| `run-design-tokens.ts` | CLI entry — runs both scanners, prints report, exits `1` if any finding                                                                                                                    |
| `check-unused.mjs`     | PurgeCSS: unused selectors in `src/ui/CSS/site/*.css` and `src/ui/CSS/projects/*.css`                                                                                                      |

Token rules are partitioned so the same issue is never counted twice (e.g. site
`rgb()` ≠ themes charcoal/black `rgb()`).

## Commands

```bash
# Full token + ownership gate (must print 0 findings)
pnpm run audit:design-tokens

# Unused site CSS selectors
pnpm run lint:css-unused

# Vitest gates (same scanners, assert empty findings)
pnpm exec vitest run tests/audit/designTokens.test.ts tests/audit/cssOwnership.test.ts
# or
pnpm run test:audit
```

## When to run

- After any change under `src/ui/CSS/tokens/`, `src/ui/CSS/site/`, or
  `src/ui/CSS/projects/`
- Before committing theme/CSS work
- Design-token rules also run via `tests/audit` inside `check:light`
  (`test:coverage`); CLI `pnpm run audit:design-tokens` is the same scanners for
  local debugging

## How to extend

1. Add a rule id in `designTokenTypes.ts` or `cssOwnershipTypes.ts`.
2. Implement detection in the matching `scan*.ts` (detection only).
3. Keep partitions: do not flag the same literal under two rules.
4. Confirm RED with a known bad case, then fix CSS until GREEN.
5. Keep `src/ui/CSS/tokens/README.md` in sync if token catalogue semantics
   change.

## Brief notes

- **Incident:** jscpd self-clone in `collectUsages` var/font loops →
  `recordTokenUsages` (kb:66732b3a-8413-4d0f-b752-bb256c022e80)

Related docs: `src/ui/CSS/tokens/README.md`.
