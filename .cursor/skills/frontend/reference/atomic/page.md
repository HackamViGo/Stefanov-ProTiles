# Page

Template with real data. The only glue between Logic and UI.

## What it is

- In Next.js: `src/app/…/page.tsx` (and `layout.tsx` under the same import rules).
- Does **only three things**: calls a loader (`src/logic`), receives ready props, passes them to one template.
- Does not assemble atoms/molecules/organisms directly.

## Flow

```
content/*.json  →  src/logic/loadXPage  →  page.tsx  →  XPageTemplate  →  UI
```

## New route

`app/<slug>/page.tsx` + `XPageTemplate` + `loadXPage` + JSON under `content/<slug>/`

## Test

Above the function limits in `docs/reference/gates.md` section 3? Something is in the wrong place.

## Bans / red flags

| You see                                   | Means                           |
| ----------------------------------------- | ------------------------------- |
| Import of atom/molecule/organism          | Use template only               |
| Reads JSON/`fs` in page instead of loader | Logic belongs in `src/logic`    |
| Business UI logic in page                 | Move to organism/hook or loader |

## Where

`src/app/`. Imports and Logic / Data / hooks: `ARCHITECTURE.md`. Function limits:
`docs/reference/gates.md` section 3.
