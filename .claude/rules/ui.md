---
paths:
  - "src/ui/**"
  - "src/app/**"
---

# src/ui/ and src/app/

Read the `frontend` skill first. Start at: `src/app/<slug>/page.tsx` → its
template → organisms. Styles: `src/ui/CSS/globals.css`; token values:
`CSS/tokens/themes.css` and `scale.css`.

- `page.tsx` calls one loader and renders one template, nothing else.
- Import direction: template → organism → molecule → atom. UI never imports
  `src/logic`.
- No Bulgarian literals: copy arrives as props.
- Site CSS reads semantic tokens only: no hex, no `--primitive-*`. No `.ts` or
  `.tsx` under `CSS/`. Delete the selectors of a deleted component.
- Never name a component `…PageBody`. Client behaviour goes in `src/ui/hooks`.
- `/home` redirects to `/`: never link to `/home`.
- CSP nonce comes from `src/proxy.ts`; inline scripts need it. After a change
  to the theme boot script run the theme e2e tests.

Check with: `pnpm run lint:cruise`, `pnpm run lint:style`,
`pnpm exec vitest run tests/ui tests/hooks`.
