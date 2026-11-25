# atoms/

- **Purpose:** one HTML element, no site content, no copy. Props only.
- **Key files:** `Button.tsx`, `Container.tsx`, `NavLink.tsx`, `Panel.tsx`,
  `Badge.tsx`, `ProgressBar.tsx`.
- **Trap:** atoms import no other components. Size caps: see
  [eslint-size-limits.md](../../../../docs/standards/eslint-size-limits.md).
- **Trap:** no Bulgarian text, no `fs`/`process.env`/data fetching, no barrel
  `index.ts`.
- **Trap:** no new "universal" atom with more than 5 props or variants before
  its third use.
- **Tests:** `pnpm run lint:eslint`, `pnpm run cruise`.
