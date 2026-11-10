# Calculator hooks

@file docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md

Client-side wizard for `/calculator`. **Entry:** `useCalculatorFlow.ts` (import this from components).

## Layout vs folder limits

Hooks are grouped by **domain** (answers, navigation, estimate, channels), not by ESLint line count alone. Thin facades and micro-hooks were merged where they only forwarded state (see [ADR-0001](../../../docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md) and [eslint-size-limits.md](../../../docs/standards/eslint-size-limits.md)).

Folder-scoped **file** and **function** caps apply only under calculator paths (other UI stays at default limits):

| Glob                                        | `max-lines` (file) | `max-lines-per-function` |
| ------------------------------------------- | ------------------ | ------------------------ |
| `src/ui/hooks/calculator/**`                | 105                | 75 (`.ts` only)          |
| `src/ui/components/molecules/calculator/**` | 105                | 130 (`.tsx`)             |
| `src/ui/components/organisms/calculator/**` | 130                | 130 (`.tsx`)             |
| `src/logic/calculator/**`                   | 200                | 70                       |
| `src/contracts/calculator/**`               | 255                | 80                       |

Flow JSON differs per branch (`bathroom`, `interior`, …); **shared** hooks live here — not four copies per branch.

## Layout

| Folder             | Role                                                |
| ------------------ | --------------------------------------------------- |
| `flow/state/`      | Wizard types                                        |
| `flow/derived/`    | Live estimate, coerced answers, `canGoNext`         |
| `flow/answers/`    | Selection, quantities, toggles                      |
| `flow/navigation/` | Next/back, auto-advance, branch pick, prompts       |
| `flow/handlers/`   | Composed event handlers for the workspace           |
| `flow/effects/`    | Scroll, focus, live region, motion timing           |
| `channels/`        | Final-screen WhatsApp / Viber / phone helpers       |
| `inquiry/`         | Hand-off to `/contacts` with encoded answers        |
| `workspace/`       | Step screen resolution, mobile offer bar visibility |

No barrel `index.ts` — import concrete modules (see project architecture rules).
