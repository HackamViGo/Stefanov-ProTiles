# Calculator hooks

<!-- brief -->

- **Purpose:** client-side wizard state for `/calculator`. Components enter
  through `session/calculatorSessionContext.ts`; the session provider owns the
  shared flow runtime.
- **Key files:** `flow/{state,derived,answers,navigation,handlers,effects}/`,
  `session/`, `channels/`, `inquiry/`, `workspace/`.
- **Trap:** shared by every branch; branch differences live in
  `content/calculator/*.json`, never in per-branch hooks.
- **Trap:** size caps: see
  [eslint-size-limits.md](../../../../docs/standards/eslint-size-limits.md);
  no barrel `index.ts`.
- **Tests:** `pnpm exec vitest run tests/hooks tests/logic/calculator`.

<!-- /brief -->

**Related:** [ARCHITECTURE.md](../../../../ARCHITECTURE.md) (shared calculator
stack); size numbers only in
[eslint-size-limits.md](../../../../docs/standards/eslint-size-limits.md).

Client-side wizard for `/calculator`. **Entry:** `session/calculatorSessionContext.ts`
for organisms; `useCalculatorFlow.ts` remains the internal runtime hook owned by
`CalculatorSessionProvider`.

## Layout vs folder limits

Hooks are grouped by **domain** (answers, navigation, estimate, channels), not
by ESLint line count alone. Thin facades and micro-hooks were merged where they
only forwarded state. Caps: see
[eslint-size-limits.md](../../../../docs/standards/eslint-size-limits.md).

Flow JSON differs per branch (`bathroom`, `interior`, …); **shared** hooks live
here — not four copies per branch.

## Layout

| Folder             | Role                                                  |
| ------------------ | ----------------------------------------------------- |
| `flow/state/`      | Wizard types                                          |
| `flow/derived/`    | Live estimate, coerced answers, `canGoNext`           |
| `flow/answers/`    | Selection, quantities, toggles                        |
| `flow/navigation/` | Next/back, auto-advance, branch pick, prompts         |
| `flow/handlers/`   | Composed event handlers for the workspace             |
| `flow/effects/`    | Scroll, focus, live region, motion timing             |
| `channels/`        | Final-screen phone action helper                      |
| `inquiry/`         | Hand-off to `/contacts` with encoded answers          |
| `session/`         | Narrow input/output contexts for calculator organisms |
| `workspace/`       | Step screen resolution, mobile offer bar visibility   |

Final-screen breakpoints use `src/ui/hooks/site/useMediaQuery.ts` via the
`CalculatorOffer` organism and `OfferSummaryBody` molecule.

No barrel `index.ts` — import concrete modules (see project architecture rules).
