# CSS/

- **Purpose:** all site styles. `tokens/` holds design tokens (own README), `site/*.css` holds component rules, `projects/` the gallery, `globals.css` is the entry.
- **Key files:** `globals.css`, `tokens.css`, `site/sections.css`, `site/base.css`.
- **Trap:** site CSS reads semantic tokens only; never hex values or `--primitive-*`.
- **Trap:** no `.ts` or `.tsx` files under `CSS/`; this is the only PascalCase folder under `src/`.
- **Trap:** unused selectors fail `lint:css-unused`; remove the CSS when you delete the component.
- **Tests:** `pnpm run lint:css`, `pnpm run audit:design-tokens`.
