---
kind: standard
id: tech-stack
title: "Tech stack"
status: draft
created: 2026-11-04
updated: 2026-11-14
owner: human
applies_to: ["**"]
related:
  - ../runbooks/setup.md
  - ./typescript.md
---

## Tech stack

The package manager is pnpm.

| Piece        | Pin                                            |
| ------------ | ---------------------------------------------- |
| Node         | `26.13.1`                                      |
| pnpm         | `12.18.0`                                      |
| Next         | `16.4.6`                                       |
| React        | `19.3.1`                                       |
| React DOM    | `19.3.1`                                       |
| TypeScript   | `6.0.3` ([strictness policy](./typescript.md)) |
| Tailwind CSS | `4.3.3`                                        |
| Stylelint    | `16.26.1`                                      |
| ESLint       | `10.13.0`                                      |
| Knip         | `6.42.1`                                       |
| jscpd        | `5.4.2`                                        |
| Vitest       | `3.2.6`                                        |
| Playwright   | `1.65.1` (`@playwright/test`)                  |
| image-size   | `2.0.3` (production)                           |
| motion       | `12.23.24` (production)                        |

**Pin rule:** exact versions only — `tests/gates/toolingConfigContract.test.ts`.

**Updates:** edit `package.json`, `pnpm install`, `pnpm audit --prod`, `pnpm run check`.

`packageManager` is `pnpm@12.18.0`. `engines.node` is `>=26.13.1 <27`. `engines.pnpm` is `>=12.18.0 <13`. `.nvmrc` is `26.13.1`.
