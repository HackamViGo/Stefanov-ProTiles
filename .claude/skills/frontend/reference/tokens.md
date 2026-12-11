# Design tokens

Hand-written CSS custom properties in `src/ui/CSS/tokens/`. Primitives, semantics,
and scale (see table) are the system. A per-component custom property is allowed
only when one component truly diverges (see below).
Consumers read semantics. Palette meaning and the component inventory stay in
[DESIGN-SYSTEM.md](../../../../DESIGN-SYSTEM.md). The token catalogue stays in
`src/ui/CSS/tokens/README.md`.

## Tiers

| Tier      | File             | Holds                                                                                                                                                    | Who may read it                        |
| --------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Primitive | `primitives.css` | Raw colours, radii, fonts, container, header height. Names start with `--primitive-`. Literals only. Declared on `:root` and never reassigned per theme. | Semantic tokens                        |
| Semantic  | `themes.css`     | Role names: `--color-*`, `--gradient-*`, shadows, focus. Each value is `var(--primitive-…)` or a complete colour (`color-mix` allowed).                  | `src/ui/CSS/site/*.css` and components |
| Scale     | `scale.css`      | Shared steps that are not theme colours: `--space-*`, `--text-*`, plus a few layout lengths. Literals on `:root`.                                        | Site CSS                               |

Component tokens are not a third file. Add one only when a single component
must diverge from the semantic token, and declare it on that component's own
selector so it does not leak. If nothing overrides it, delete it and read the
semantic token.

## Names

A name is a role, read left to right: `category-concept-variant-state`.

```css
--color-text
--color-text-muted
--color-header-link-active
--color-bg
```

The theme lives on the selector that assigns the value, not in the name.
`--color-bg` is true in both themes. `--color-dark-bg` is not a token in this
repo.

```css
[data-theme="light"] {
  --color-bg: var(--primitive-warm-white);
  --color-text: var(--primitive-charcoal);
}
[data-theme="dark"] {
  --color-bg: var(--primitive-charcoal);
  --color-text: var(--primitive-warm-white);
}
```

New semantic names describe the job (`surface`, `text`, `accent`, `border`,
`danger`). Do not add `--color-accent-2` for a colour that is the same role.
Primitives may keep a material word (`--primitive-gold-light-theme`) because
they name a swatch, not a use.

Store a complete colour. A bare channel triplet is not a colour.

## Where a new value goes

1. A literal swatch, radius, or font → `primitives.css` (or `scale.css` for a
   spacing or type step).
2. A decision more than one component shares, or that should move with the
   theme → semantic token in `themes.css`, aliased to a primitive. Set it in
   both `[data-theme="light"]` and `[data-theme="dark"]`.
3. One component genuinely different from that semantic → one custom property
   on its selector, aliased to the semantic token.

Site CSS and TSX do not read `--primitive-*` and do not contain hex or rgb.
They use classes whose rules call `var(--color-…)` or another semantic token.

## Checks

After a token edit run `pnpm run lint:style` and spot-check pages for unused
selectors, near-duplicate roles, and tier leaks (a site sheet reading a
primitive or a raw colour).
