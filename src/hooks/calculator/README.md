# Calculator hooks

Client-side wizard for `/calculator`. **Entry:** `useCalculatorFlow.ts` (import this from components).

## Why many files?

One hook per concern (answers, navigation, prompts, estimate, channels) keeps each file under the ESLint line limit and avoids circular imports. Flow JSON differs per branch (`bathroom`, `interior`, …); **shared** hooks live here — not four copies per branch.

## Layout

| Folder             | Role                                                |
| ------------------ | --------------------------------------------------- |
| `flow/state/`      | React state, wizard return shape, types             |
| `flow/derived/`    | Live estimate, coerced answers, `canGoNext`         |
| `flow/answers/`    | Selection, quantities, toggles                      |
| `flow/navigation/` | Next/back, auto-advance, branch pick, prompts       |
| `flow/handlers/`   | Composed event handlers for the workspace           |
| `flow/effects/`    | Scroll, focus, live region, motion timing           |
| `channels/`        | Final-screen WhatsApp / Viber / phone helpers       |
| `inquiry/`         | Hand-off to `/contacts` with encoded answers        |
| `workspace/`       | Step screen resolution, mobile offer bar visibility |

No barrel `index.ts` — import concrete modules (see project architecture rules).
