---
kind: standard
id: tech-stack
title: "Tech stack"
status: active
created: 2026-11-04
updated: 2026-11-26
owner: human
applies_to: ["**"]
related:
  - ../runbooks/setup.md
  - ./typescript.md
---

## Tech stack

**SoT for versions:** `package.json`, `.nvmrc`, and `vercel.json` — never trust
this table over those files. This page is the human-readable pin mirror; a
drift test fails when the table disagrees.

The package manager is pnpm.

| Piece        | Pin                                            |
| ------------ | ---------------------------------------------- |
| Node         | `26.13.1`                                      |
| pnpm         | `12.18.0`                                      |
| Next         | `16.4.6`                                       |
| React        | `19.3.1`                                       |
| React DOM    | `19.3.1`                                       |
| TypeScript   | `6.0.3` ([strictness policy](./typescript.md)) |
| Tailwind CSS | `4.3.5`                                        |
| Stylelint    | `16.26.1`                                      |
| ESLint       | `10.15.0`                                      |
| Knip         | `6.48.0`                                       |
| jscpd        | `5.4.3`                                        |
| Vitest       | `4.1.12`                                       |
| Playwright   | `1.65.1` (`@playwright/test`)                  |
| image-size   | `2.1.0` (production)                           |
| motion       | `14.14.0` (production)                         |

**Pin rule:** exact versions only in `package.json` — enforced by
`tests/gates/toolingConfigContract.test.ts`. **This table must match
`package.json`** (checked by `tests/audit/techStackPins.test.ts`).

**Updates:** edit `package.json`, `pnpm install`, `pnpm audit --prod`,
`pnpm run check`, then sync this table.

`packageManager` is `pnpm@12.18.0`. `engines.node` is `>=26.13.1 <27`.
`engines.pnpm` is `>=12.18.0 <13`. `.nvmrc` is `26.13.1`.
