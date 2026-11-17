# CSS/

- **Purpose:** all site styles. `tokens/` holds design tokens (own README),
  `site/*.css` holds component rules, `projects/` the gallery, `globals.css` is
  the entry.
- **Key files:** `globals.css`, `tokens.css`, `site/sections.css`,
  `site/base.css`.
- **Trap:** site CSS reads semantic tokens only; never hex values or
  `--primitive-*`.
- **Trap:** no `.ts` or `.tsx` files under `CSS/`; this is the only PascalCase
  folder under `src/`.
- **Trap:** unused selectors fail `lint:css-unused`; remove the CSS when you
  delete the component.
- **Incident:** jscpd calculator/inquiry CSS chrome clones → shared selector
  groups (kb:8777104c-6668-4d7e-82b1-64068a263919)
- **Incident:** jscpd serif italic clone quote ↔ mid-prompt in
  `site/sections.css` → shared selector list
  (kb:830670d6-2241-4e09-af0e-cc0a023ffcd1)
- **Tests:** `pnpm run lint:css`, `pnpm run audit:design-tokens`.
