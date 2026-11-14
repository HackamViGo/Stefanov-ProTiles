---
kind: standard
id: tech-stack
title: "Tech stack"
status: draft
created: 2026-11-04
updated: 2026-11-13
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
| Node         | `24.22.2`                                      |
| pnpm         | `12.15.0`                                      |
| Next         | `16.4.2`                                       |
| React        | `19.3.1`                                       |
| React DOM    | `19.3.1`                                       |
| TypeScript   | `6.0.3` ([strictness policy](./typescript.md)) |
| Tailwind CSS | `4.3.3`                                        |
| Stylelint    | `16.26.1`                                      |
| ESLint       | `10.13.0`                                      |
| Knip         | `6.42.1`                                       |
| jscpd        | `5.4.2`                                        |
| Vitest       | `3.2.6`                                        |
| Playwright   | `1.55.1` (`@playwright/test`)                  |
| image-size   | `2.0.3` (production)                           |
| motion       | `12.23.24` (production)                        |

**Pin rule:** exact versions only — `tests/gates/toolingConfigContract.test.ts`.

**Updates:** edit `package.json`, `pnpm install`, `pnpm audit --prod`, `pnpm run check`.

`packageManager` is `pnpm@12.15.0`. `engines.node` is `>=24.22.2 <25`. `engines.pnpm` is `>=12.15.0 <13`. `.nvmrc` is `24.22.2`.
